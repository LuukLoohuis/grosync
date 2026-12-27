/**
 * In welke maanden groente en fruit van Nederlandse bodem komt, volgens de
 * seizoenskalender van Greenpeace Nederland (2024). Wat daar (bijna) het hele
 * jaar in staat, zoals prei, wortel en appel, ontbreekt: dat zegt niets.
 */
export const SEIZOEN = {
  boerenkool: { maanden: [1, 2, 3, 10, 11, 12], woorden: ['boerenkool', 'kale'] },
  spruitjes: { maanden: [1, 2, 3, 9, 10, 11, 12], woorden: ['spruitjes', 'spruiten', 'sprouts'] },
  knolselderij: { maanden: [1, 2, 3, 8, 9, 10, 11, 12], woorden: ['knolselderij', 'celeriac'] },
  pastinaak: { maanden: [1, 2, 3, 10, 11, 12], woorden: ['pastinaak', 'pastinaken', 'parsnip', 'parsnips'] },
  witlof: { maanden: [1, 2, 3, 10, 11, 12], woorden: ['witlof', 'chicory'] },
  pompoen: { maanden: [1, 2, 3, 9, 10, 11, 12], woorden: ['pompoen', 'pumpkin', 'squash'] },
  veldsla: { maanden: [1, 2, 3, 10, 11, 12], woorden: ['veldsla'] },
  schorseneer: { maanden: [1, 2, 3, 9, 10, 11, 12], woorden: ['schorseneer', 'schorseneren', 'salsify'] },
  koolraap: { maanden: [1, 2, 11, 12], woorden: ['koolraap', 'swede'] },
  wittekool: { maanden: [1, 2, 4, 7, 8, 9, 10, 11, 12], woorden: ['witte kool', 'white cabbage'] },
  andijvie: { maanden: [4, 5, 6, 7, 8, 9, 10, 11, 12], woorden: ['andijvie'] },
  asperge: { maanden: [4, 5, 6], woorden: ['asperge', 'asperges', 'asparagus'] },
  rabarber: { maanden: [4, 5, 6], woorden: ['rabarber', 'rhubarb'] },
  bloemkool: { maanden: [4, 5, 6, 7, 8, 9, 10, 11], woorden: ['bloemkool', 'cauliflower'] },
  broccoli: { maanden: [5, 6, 7, 8, 9, 10, 11], woorden: ['broccoli'] },
  spinazie: { maanden: [3, 4, 5, 6, 7, 8, 9, 10], woorden: ['spinazie', 'spinach'] },
  radijs: { maanden: [3, 4, 5, 6, 7, 8, 9, 10], woorden: ['radijs', 'radijsjes', 'radish', 'radishes'] },
  paksoi: { maanden: [4, 5, 6, 7, 8, 9, 10], woorden: ['paksoi', 'pak choi', 'bok choy'] },
  spitskool: { maanden: [5, 6, 7, 8, 9], woorden: ['spitskool', 'pointed cabbage'] },
  sperzieboon: { maanden: [6, 7, 8, 9, 10], woorden: ['sperziebonen', 'green beans'] },
  tuinboon: { maanden: [6, 7], woorden: ['tuinbonen', 'broad beans'] },
  tomaat: { maanden: [6, 7, 8, 9, 10], woorden: ['tomaat', 'tomaten', 'tomato', 'tomatoes'] },
  komkommer: { maanden: [6, 7, 8, 9, 10], woorden: ['komkommer', 'cucumber'] },
  venkel: { maanden: [6, 7, 8, 9, 10, 11], woorden: ['venkel', 'fennel'] },
  courgette: { maanden: [7, 8, 9, 10], woorden: ['courgette', 'courgettes', 'zucchini'] },
  aubergine: { maanden: [7, 8, 9, 10], woorden: ['aubergine', 'aubergines', 'eggplant'] },
  paprika: { maanden: [7, 8, 9, 10], woorden: ['paprika', "paprika's", 'bell pepper', 'bell peppers'] },
  bleekselderij: { maanden: [7, 8, 9, 10, 11], woorden: ['bleekselderij', 'celery'] },
  aardbei: { maanden: [5, 6, 7, 8, 9], woorden: ['aardbeien', 'strawberries'] },
  framboos: { maanden: [6, 7, 8, 9, 10], woorden: ['frambozen', 'raspberries'] },
  kers: { maanden: [6, 7, 8], woorden: ['kersen', 'cherries'] },
  blauwebes: { maanden: [6, 7, 8], woorden: ['blauwe bessen', 'blueberries'] },
  pruim: { maanden: [7, 8, 9], woorden: ['pruimen', 'plums'] },
  druif: { maanden: [8, 9, 10], woorden: ['druiven', 'grapes'] },
} satisfies Record<string, { maanden: number[]; woorden: string[] }>;

export type SeizoensProduct = keyof typeof SEIZOEN;

// Uit blik, potje of vriezer, of als kruid: daar zegt het seizoen niets over.
const BEWERKT = /blik|\btins?\b|\bcans?\b|canned|tinned|pot(je)?\b|\bjar\b|diepvries|frozen|gedroogd|dried|gezeefd|puree|purée|paste|poeder|powder|gerookt|smoked|zaad|zaden|seeds?\b|pitten|\bjam\b|\btl\b|\btsp\b/i;

// Tijdzones op het zuidelijk halfrond, waar het nu het omgekeerde seizoen is.
const ZUID = /^(Australia|Antarctica)\/|^Pacific\/Auckland$|^Africa\/Johannesburg$|^America\/(Argentina\/.+|Buenos_Aires|Santiago|Montevideo|Sao_Paulo)$/;

/** De maand (1-12) zoals die op de Nederlandse kalender zou heten; op het zuidelijk halfrond een half jaar verschoven. */
export const seizoensMaand = (
  datum = new Date(),
  tijdzone = Intl.DateTimeFormat().resolvedOptions().timeZone,
): number => ((datum.getMonth() + (ZUID.test(tijdzone) ? 6 : 0)) % 12) + 1;

export const isInSeizoen = (product: SeizoensProduct, maand = seizoensMaand()): boolean =>
  (SEIZOEN[product].maanden as number[]).includes(maand);

/** Zit er verse groente of fruit in die nu in het seizoen is? Leest Nederlandse en Engelse ingrediënten. */
export const heeftSeizoensproduct = (ingredienten: string[], maand = seizoensMaand()): boolean => {
  const woorden = (Object.keys(SEIZOEN) as SeizoensProduct[])
    .filter((product) => isInSeizoen(product, maand))
    .flatMap((product) => SEIZOEN[product].woorden);
  if (woorden.length === 0) return false;
  const raak = new RegExp(`(^|[^\\p{L}])(${woorden.join('|')})([^\\p{L}]|$)`, 'iu');
  return ingredienten.some((regel) => raak.test(regel) && !BEWERKT.test(regel));
};
