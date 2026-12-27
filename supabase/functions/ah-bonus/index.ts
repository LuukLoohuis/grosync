import { BULK_MECHANISM, BULK_TITLE, NON_FOOD_CATEGORY, TREAT_CATEGORY, bouwIndex, voordeel, zoekTreffers } from './match.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// AH has no public API; this is the anonymous flow of its own app, the same one ah-products uses.
const AH_HEADERS = { 'User-Agent': 'Appie/8.22.3', 'x-application': 'AHWEBSHOP', 'Content-Type': 'application/json' };
const PAGE_SIZE = 100;
const MAX_PAGES = 30;
const AH_CONCURRENCY = 10;
const MAX_RECIPES = 60;
// Zoveel ingrediënten legt de keurmeester in één keer voor; de rest gaat ongekeurd door.
const MAX_KEURING = 240;
// Zoveel ingrediënten per vraag aan het taalmodel; de rondes lopen naast elkaar.
const RONDE = 20;

// Tekstmodel: standaard OpenAI, maar zet DEEPSEEK_API_KEY en alles wat tekst is
// loopt via DeepSeek. De keuze in Beheer wint.
const textApi = (settings = { provider: '', textModel: '' }) => {
  const deepseek = Deno.env.get('DEEPSEEK_API_KEY') ?? '';
  const openai = Deno.env.get('OPENAI_API_KEY') ?? '';
  const wantsDeepseek = settings.provider ? settings.provider === 'deepseek' : Boolean(deepseek);
  if (wantsDeepseek && deepseek) {
    return {
      key: deepseek,
      endpoint: (Deno.env.get('TEXT_API_BASE') || 'https://api.deepseek.com/v1') + '/chat/completions',
      model: settings.textModel || Deno.env.get('TEXT_MODEL') || 'deepseek-chat',
    };
  }
  return {
    key: openai,
    endpoint: (Deno.env.get('TEXT_API_BASE') || 'https://api.openai.com/v1') + '/chat/completions',
    model: settings.textModel || Deno.env.get('TEXT_MODEL') || 'gpt-4o-mini',
  };
};

/** Instellingen uit de database; leeg betekent: val terug op de omgeving. */
async function aiSettings(): Promise<{ provider: string; textModel: string }> {
  const leeg = { provider: '', textModel: '' };
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !key) return leeg;
  try {
    const response = await fetch(`${url}/rest/v1/app_settings?key=eq.ai&select=value`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!response.ok) return leeg;
    const rows = await response.json();
    const value = rows?.[0]?.value ?? {};
    return { provider: String(value.provider ?? ''), textModel: String(value.text_model ?? '') };
  } catch (error) {
    console.error('Instellingen lezen mislukt:', error);
    return leeg;
  }
}

type Vraag = { recept: string; ingredient: string; kandidaten: BonusRow[] };

// Wat eenmaal gekozen is, blijft gekozen zolang deze instantie leeft: de bonus
// wisselt maandag, de recepten zelden. Null: geen van de kandidaten past.
const geheugen = new Map<string, number | null>();
const sleutelVan = ({ ingredient, kandidaten }: Omit<Vraag, 'recept'>) =>
  `${ingredient.trim().toLowerCase()}|${kandidaten.map((k) => k.product_id).join(',')}`;

/**
 * De woordregels vinden kandidaten; welke daarvan echt is wat het recept vraagt,
 * kan een woordregel niet zien. "Vanilla extract" deelt een woord met
 * vanilleyoghurt, en roomkaas bieslook is geen roomkaas. Het taalmodel kiest er
 * één of geen. Gaat dat mis, dan blijven de regels leidend — liever een
 * twijfelachtige treffer dan een lege Bonus-tab door een storing.
 */
async function kies(vragen: Vraag[]): Promise<{ keuze: Map<string, number | null>; gekeurd: boolean }> {
  const keuze = new Map<string, number | null>();
  const open = new Map<string, Vraag>();
  for (const vraag of vragen) {
    const sleutel = sleutelVan(vraag);
    const eerder = geheugen.get(sleutel);
    keuze.set(sleutel, eerder === undefined ? vraag.kandidaten[0].product_id : eerder);
    if (eerder === undefined) open.set(sleutel, vraag);
  }
  if (open.size === 0) return { keuze, gekeurd: true };

  const ai = textApi(await aiSettings());
  if (!ai.key) return { keuze, gekeurd: false };
  // Kleine rondes naast elkaar: één grote vraag liep tegen de time-out aan, en
  // dan ging alles ongekeurd door ("garlic" → Philadelphia knoflook).
  const voorleggen = [...open.values()].slice(0, MAX_KEURING);
  const rondes: Vraag[][] = [];
  for (let i = 0; i < voorleggen.length; i += RONDE) rondes.push(voorleggen.slice(i, i + RONDE));
  const uitslagen = await Promise.all(rondes.map((ronde) => kiesRonde(ronde, ai)));
  rondes.forEach((ronde, r) => {
    const uitslag = uitslagen[r];
    // Een ronde die mislukte: de regels blijven leidend, maar we onthouden niets.
    if (!uitslag) return;
    ronde.forEach((vraag, i) => {
      const gekozen = vraag.kandidaten[Number(uitslag[i + 1]) - 1]?.product_id ?? null;
      geheugen.set(sleutelVan(vraag), gekozen);
      keuze.set(sleutelVan(vraag), gekozen);
    });
  });
  return { keuze, gekeurd: uitslagen.every(Boolean) };
}

/** Eén ronde langs het taalmodel: per vraag het nummer van de kandidaat (0 is geen), of null als het misging. */
async function kiesRonde(ronde: Vraag[], ai: ReturnType<typeof textApi>): Promise<Record<string, unknown> | null> {
  const regels = ronde.map((vraag, i) =>
    `${i + 1}. Recept «${vraag.recept}» vraagt: «${vraag.ingredient}»\n` +
    vraag.kandidaten.map((k, n) => `   ${n + 1}) ${k.title}`).join('\n'));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(ai.endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { Authorization: `Bearer ${ai.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ai.model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Je kiest welk supermarktproduct precies is wat een recept vraagt. Antwoord alleen als JSON.',
          },
          {
            role: 'user',
            content:
              'Per nummer staat wat een recept vraagt, met daaronder producten van Albert Heijn die erbij gezocht zijn. ' +
              'Kies per nummer het product dat iemand die dit recept kookt zou kopen voor dát ingrediënt, of 0 als er geen past. ' +
              'Passen er meer, kies dan de eerste die past.\n' +
              'Een product past als het hetzelfde product is, ook in een gewone variant: heel of gesneden, vers of instant, ' +
              'huismerk of A-merk, andere maat of verpakking. Voorbeelden die passen: ' +
              '"volkoren brood" → "AH Rond volkoren heel"; "noodles" → "instant noodles"; ' +
              '"zoete aardappel" → "zoete aardappel, gesneden"; "kipfilet" → "AH Scharrel kipfilet"; "eieren" → "scharreleieren".\n' +
              'Een product past niet als het een ander product is dat toevallig een woord deelt, of een smaak of vorm heeft die het recept niet vraagt. ' +
              'Voorbeelden die niet passen: "vanilla extract" → "vanille yoghurt"; "cream cheese" → "roomkaas bieslook"; ' +
              '"garlic bulb" → "Philadelphia knoflook"; "lemon" → "kwark citroen"; "butter beans" → "Peanut butter cup"; ' +
              '"red pepper flakes" → "rauwkost paprika"; ' +
              '"melk" → "chocoladehagel melk"; "aardappel" → "chips"; "kokosmelk" → "kokos drink"; "groente" → "kant-en-klare maaltijd".\n\n' +
              regels.join('\n') +
              '\n\nJSON, met elk nummer erin: {"keuzes":{"1":2,"2":0}}',
          },
        ],
      }),
    });
    if (!response.ok) throw new Error(`keuring ${response.status}`);
    const data = await response.json();
    const keuzes = JSON.parse(data.choices?.[0]?.message?.content || '{}')?.keuzes;
    if (!keuzes || typeof keuzes !== 'object') throw new Error('keuring zonder keuzes');
    return keuzes;
  } catch (error) {
    console.error('Keuringsronde mislukt, regels blijven leidend:', error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

type BonusRow = {
  product_id: number;
  title: string;
  unit_size: string | null;
  category: string | null;
  mechanism: string | null;
  price: number | null;
  price_before: number | null;
  start_date: string | null;
  end_date: string | null;
  image_url: string | null;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const env = (name: string) => Deno.env.get(name) ?? '';

async function isSignedIn(req: Request): Promise<boolean> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return false;
  const response = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, {
    headers: { apikey: env('SUPABASE_ANON_KEY'), Authorization: `Bearer ${token}` },
  });
  return response.ok;
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function ahToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const response = await fetch('https://api.ah.nl/mobile-auth/v1/auth/token/anonymous', {
    method: 'POST',
    headers: AH_HEADERS,
    body: JSON.stringify({ clientId: 'appie' }),
  });
  if (!response.ok) throw new Error(`AH token request failed: ${response.status}`);
  const data = await response.json();
  cachedToken = { value: data.access_token, expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000 };
  return cachedToken.value;
}

// AH documents none of this, so the fields are only checked where they are read.
type AhJson = Record<string, any>;

async function ahGet(path: string): Promise<AhJson | null> {
  try {
    const response = await fetch(`https://api.ah.nl/mobile-services/${path}`, {
      headers: { ...AH_HEADERS, Authorization: `Bearer ${await ahToken()}` },
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) return await response.json();
    console.error('AH bonus request failed:', path, response.status);
  } catch (error) {
    console.error('AH bonus request failed:', path, error);
  }
  return null;
}

async function mapWithConcurrency<T, R>(values: T[], fn: (value: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(values.length);
  let next = 0;
  const worker = async () => {
    while (next < values.length) {
      const index = next++;
      results[index] = await fn(values[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(AH_CONCURRENCY, values.length) }, worker));
  return results;
}

/** The date in the Netherlands, as AH writes it: "2026-12-28". */
const datumNL = (tijd = Date.now()) => new Date(tijd).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });

// AH already lists next week's offers from Friday on.
const geldtVandaag = (row: BonusRow) => {
  const vandaag = datumNL();
  return (row.start_date ?? vandaag) <= vandaag && (row.end_date ?? vandaag) >= vandaag;
};

const toRows = (products: AhJson[], category: string | null = null): BonusRow[] =>
  products
    .filter((p) => typeof p.webshopId === 'number' && p.isBonus)
    .map((p) => ({
      product_id: p.webshopId,
      title: p.title || '',
      unit_size: p.salesUnitSize || null,
      category: p.mainCategory || category,
      mechanism: p.bonusMechanism || null,
      price: typeof p.currentPrice === 'number' ? p.currentPrice : null,
      price_before: typeof p.priceBeforeBonus === 'number' ? p.priceBeforeBonus : null,
      start_date: p.bonusStartDate || null,
      end_date: p.bonusEndDate || null,
      image_url: p.images?.[0]?.url || null,
    }));

/** This week's bonus the way AH's own app shows it: per department, and per offer the products in it. */
async function fetchBonusPage(): Promise<BonusRow[]> {
  const vandaag = datumNL();
  const metadata = await ahGet('bonuspage/v3/metadata');
  const week = (metadata?.periods ?? []).find((p: Record<string, string>) => p.bonusStartDate <= vandaag && p.bonusEndDate >= vandaag);
  const urls: string[] = (week?.tabs ?? [])
    .flatMap((tab: AhJson) => tab.urlMetadataList ?? [])
    .map((section: Record<string, string>) => section.url)
    .filter((url: string) => url.includes('promotionType=NATIONAL'));
  const sections = await mapWithConcurrency(urls, ahGet);
  const offers = sections.flatMap((section) =>
    (section?.bonusGroupOrProducts ?? []).map((offer: AhJson) => ({ ...offer, category: section?.sectionDescription })));
  const perOffer = await mapWithConcurrency(offers, async ({ product, bonusGroup, category }: AhJson) => {
    if (product) return toRows([product], category);
    const segment = bonusGroup ? await ahGet(`bonuspage/v2/segment?segmentId=${bonusGroup.segmentId}`) : null;
    return toRows(segment?.products ?? [], category);
  });
  return perOffer.flat();
}

/**
 * The bonus page leaves out some running offers ("AH Snoepgroente, 3 voor 5.00")
 * that search does return. Search stops at 3000 of some 17000 rows, most of them
 * bulk deals the matcher skips, so it only fills the gaps.
 */
async function searchBonus(): Promise<BonusRow[]> {
  const pages = await mapWithConcurrency(Array.from({ length: MAX_PAGES }, (_, page) => page), (page) =>
    ahGet(`product/search/v2?query=&size=${PAGE_SIZE}&page=${page}&sortOn=RELEVANCE&filters=${encodeURIComponent('bonus=true')}`));
  return pages.flatMap((page) => toRows(page?.products ?? []))
    .filter((row) => row.mechanism && !BULK_MECHANISM.test(row.mechanism));
}

const rest = (path: string, init: RequestInit = {}) =>
  fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env('SUPABASE_SERVICE_ROLE_KEY'),
      Authorization: `Bearer ${env('SUPABASE_SERVICE_ROLE_KEY')}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

// PostgREST geeft standaard hoogstens duizend rijen terug. De bonus is groter,
// dus lezen we hem per blok: anders legden we maar een derde langs je recepten.
const BLOK = 1000;

async function storedBonus(): Promise<BonusRow[] & { length: number }> {
  const rows: BonusRow[] = [];
  for (let start = 0; ; start += BLOK) {
    const response = await rest('bonus_products?select=*&order=title.asc', {
      headers: { Range: `${start}-${start + BLOK - 1}`, 'Range-Unit': 'items' },
    });
    if (!response.ok) {
      console.error('Reading stored bonus failed:', response.status, await response.text());
      break;
    }
    const blok: BonusRow[] = await response.json();
    rows.push(...blok);
    if (blok.length < BLOK) break;
  }
  return rows.filter(geldtVandaag) as BonusRow[] & { length: number };
}

async function newestFetch(): Promise<number> {
  const response = await rest('bonus_products?select=fetched_at&order=fetched_at.desc&limit=1');
  if (!response.ok) return 0;
  const rows = await response.json();
  return rows[0]?.fetched_at ? new Date(rows[0].fetched_at).getTime() : 0;
}

async function refreshBonus(): Promise<BonusRow[]> {
  const page = await fetchBonusPage();
  // Without the bonus page the search alone would pass for the whole bonus all day.
  if (page.length === 0) return [];
  const byId = new Map([...await searchBonus(), ...page].map((row) => [row.product_id, row]));
  const rows = [...byId.values()].filter(geldtVandaag);

  const fetched_at = new Date().toISOString();
  const withTime = rows.map((row) => ({ ...row, fetched_at }));
  for (let i = 0; i < withTime.length; i += 500) {
    const response = await rest('bonus_products?on_conflict=product_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(withTime.slice(i, i + 500)),
    });
    if (!response.ok) console.error('Storing bonus failed:', response.status, (await response.text()).slice(0, 200));
  }
  // Offers that ended are no longer in the list AH returns.
  await rest(`bonus_products?fetched_at=lt.${encodeURIComponent(fetched_at)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  console.log('Bonus refreshed:', rows.length, 'products');
  return withTime;
}


// A handful of cooking ingredients, spread over departments, for "Maak een recept van de bonus".
// This travels with the answer so recipes also work before the bonus_products table exists.
const SAMPLE_SIZE = 70;

function sampleOffers(bonus: BonusRow[]) {
  const usable = bonus.filter((row) => {
    const category = row.category ?? '';
    if (!category || NON_FOOD_CATEGORY.test(category) || TREAT_CATEGORY.test(category)) return false;
    // Een tweepak met 3% volume voordeel is geen aanbieding om je week op te bouwen.
    return !BULK_TITLE.test(row.title) && !BULK_MECHANISM.test(row.mechanism ?? '');
  });
  const byCategory = new Map<string, BonusRow[]>();
  for (const row of usable) {
    const list = byCategory.get(row.category ?? '') ?? [];
    list.push(row);
    byCategory.set(row.category ?? '', list);
  }
  const picked: BonusRow[] = [];
  for (let round = 0; round < 12 && picked.length < SAMPLE_SIZE; round++) {
    let added = false;
    for (const list of byCategory.values()) {
      const row = list[round];
      if (!row) continue;
      picked.push(row);
      added = true;
      if (picked.length >= SAMPLE_SIZE) break;
    }
    if (!added) break;
  }
  return picked.map((row) => ({
    title: row.title,
    category: row.category,
    price: row.price,
    price_before: row.price_before,
    mechanism: row.mechanism,
    image_url: row.image_url,
    saving: voordeel(row).perStuk,
    minCount: voordeel(row).vanaf,
  }));
}


type Recipe = { id: string; name: string; ingredients: string[] };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    if (!(await isSignedIn(req))) return json({ error: 'Sign in required' }, 401);

    const body = await req.json().catch(() => ({}));
    const recipes: Recipe[] = (Array.isArray(body?.recipes) ? body.recipes : [])
      .filter((r: Record<string, unknown>) => typeof r?.id === 'string' && Array.isArray(r?.ingredients))
      .slice(0, MAX_RECIPES);

    // One fetch a day serves everyone.
    let bonus = datumNL(await newestFetch()) === datumNL() ? await storedBonus() : await refreshBonus();
    if (bonus.length === 0) bonus = await storedBonus();
    if (bonus.length === 0) return json({ error: 'Geen bonus gevonden' }, 502);

    const index = bouwIndex(bonus);

    // De regels vinden kandidaten; het taalmodel zegt welke klopt.
    const perRecept = recipes.map((recipe) => ({ recipe, treffers: zoekTreffers(recipe.ingredients, index) }));
    const { keuze, gekeurd } = await kies(perRecept.flatMap(({ recipe, treffers }) =>
      treffers.map((treffer) => ({ recept: recipe.name, ...treffer }))));
    const afgekeurd: { ingredient: string; title: string }[] = [];
    const matches = perRecept
      .map(({ recipe, treffers }) => {
        const gebruikt = new Set<number>();
        const hits = treffers.flatMap((treffer) => {
          const { ingredient, kandidaten } = treffer;
          const product = kandidaten.find((k) => k.product_id === keuze.get(sleutelVan(treffer)));
          if (!product) {
            afgekeurd.push({ ingredient, title: kandidaten[0].title });
            return [];
          }
          if (gebruikt.has(product.product_id)) return [];
          gebruikt.add(product.product_id);
          const { perStuk, vanaf } = voordeel(product);
          return [{
            ingredient,
            title: product.title,
            mechanism: product.mechanism,
            price: product.price,
            priceBefore: product.price_before,
            productId: product.product_id,
            imageUrl: product.image_url,
            unitSize: product.unit_size,
            saving: perStuk,
            minCount: vanaf,
          }];
        });
        return {
          recipeId: recipe.id,
          name: recipe.name,
          ingredientCount: recipe.ingredients.length,
          hits,
          saving: Math.round(hits.reduce((sum, hit) => sum + hit.saving, 0) * 100) / 100,
        };
      })
      .filter((match) => match.hits.length > 0)
      .sort((a, b) => b.hits.length - a.hits.length || b.saving - a.saving);

    // Most offers end on the same Sunday; some run for months, so only look at the coming weeks.
    const horizon = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const dateCount = new Map<string, number>();
    for (const row of bonus) {
      if (row.end_date && row.end_date <= horizon) dateCount.set(row.end_date, (dateCount.get(row.end_date) ?? 0) + 1);
    }
    const endDate = [...dateCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    return json({ matches, bonusCount: bonus.length, endDate, sample: sampleOffers(bonus), gekeurd, afgekeurd });
  } catch (error) {
    console.error('ah-bonus failed:', error);
    return json({ error: 'Bonus ophalen lukte niet' }, 500);
  }
});
