import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import type { AhMatch } from '@/services/ahApi';
import { ANDERE_WINKELS_AAN } from '@/lib/ahKoppeling';
import { GroceryItem } from '@/types';
import { deleteWithUndo } from '@/lib/undoableDelete';
import { meldToegevoegd } from '@/lib/meldingen';
import { flushGroceryChanges, pendingGroceryChanges, saveGroceryChange, type GroceryChange } from '@/lib/offlineQueue';
import { t } from '@/lib/i18n';
import { MAX_COUNT, withCount } from '@/lib/itemCount';
import { prijsVoorAantal, stukVan } from '@/lib/meerkoop';
import { isLeeg, sleutelVan, type Herinnering } from '@/lib/onthouden';

type GroceryRow = Database['public']['Tables']['grocery_items']['Row'];
type GroceryInsert = Database['public']['Tables']['grocery_items']['Insert'];

const toGroceryItem = (row: GroceryRow): GroceryItem => ({
  id: row.id,
  name: row.name,
  checked: row.checked,
  fromRecipe: row.from_recipe || undefined,
  price: row.price ?? null,
  priceCheckedAt: row.price_checked_at,
  priceBefore: row.price_before ?? null,
  note: row.note ?? null,
  photo: row.photo ?? null,
  store: row.store ?? null,
  createdAt: row.created_at,
  ahProduct: row.ah_product_id
    ? {
        id: row.ah_product_id,
        // Bestaan pas na migratie 20261024120000_product_store; daarvoor undefined, dus AH.
        store: (row.product_store as 'Jumbo' | 'Dirk' | null | undefined) ?? null,
        url: row.product_url ?? null,
        title: row.ah_product_title || '',
        unitSize: row.ah_unit_size,
        quantity: row.ah_quantity || 1,
        imageUrl: row.ah_image_url,
        isBonus: Boolean(row.ah_is_bonus),
        bonusMechanism: row.ah_bonus_mechanism ?? null,
        category: row.ah_category,
      }
    : null,
});

// A renamed item (e.g. after merging duplicates) no longer matches its AH product.
const CLEARED_AH_MATCH = {
  price: null,
  price_before: null,
  ah_product_id: null,
  ah_product_title: null,
  ah_unit_size: null,
  ah_quantity: null,
  ah_image_url: null,
  ah_is_bonus: null,
  ah_bonus_mechanism: null,
  ah_category: null,
  // These columns exist only after the product_store migration.
  ...(ANDERE_WINKELS_AAN ? { product_store: null, product_url: null } : {}),
  price_checked_at: null,
};

// The last list this device saw, so the list opens in the store without signal.
const cacheKey = (userId: string) => `couplecart-list-${userId}`;

const readCachedList = (userId: string): GroceryItem[] | null => {
  try {
    const raw = localStorage.getItem(cacheKey(userId));
    return raw ? (JSON.parse(raw) as GroceryItem[]) : null;
  } catch {
    return null;
  }
};

const writeCachedList = (userId: string, items: GroceryItem[]) => {
  try {
    localStorage.setItem(cacheKey(userId), JSON.stringify(items));
  } catch {
    // Storage full or blocked; the list still works online.
  }
};

// A client-made id lets an item added without signal be checked off or removed before it reaches the server.
const newRow = (userId: string, name: string, fromRecipe?: string, extra: Partial<Herinnering> = {}): GroceryInsert => ({
  id: crypto.randomUUID(),
  user_id: userId,
  name,
  from_recipe: fromRecipe || null,
  checked: false,
  created_at: new Date().toISOString(),
  ...(extra.store ? { store: extra.store } : {}),
  ...(extra.note ? { note: extra.note } : {}),
  ...(extra.photo ? { photo: extra.photo } : {}),
});

const geheugenKey = (userId: string) => `couplecart-onthouden-${userId}`;

const rowToItem = (row: GroceryInsert): GroceryItem => ({
  id: row.id!,
  name: row.name,
  checked: Boolean(row.checked),
  fromRecipe: row.from_recipe || undefined,
  price: null,
  priceCheckedAt: null,
  ahProduct: null,
  store: row.store ?? null,
  note: row.note ?? null,
  photo: row.photo ?? null,
  createdAt: row.created_at,
});

const ahKolommen = ({ price, priceBefore, priceCheckedAt, ahProduct }: GroceryItem) => ({
  price: price ?? null,
  price_before: priceBefore ?? null,
  price_checked_at: priceCheckedAt ?? null,
  ah_product_id: ahProduct?.id ?? null,
  ah_product_title: ahProduct?.title ?? null,
  ah_unit_size: ahProduct?.unitSize ?? null,
  ah_quantity: ahProduct?.quantity ?? null,
  ah_image_url: ahProduct?.imageUrl ?? null,
  ah_is_bonus: ahProduct?.isBonus ?? null,
  ah_bonus_mechanism: ahProduct?.bonusMechanism ?? null,
  ah_category: ahProduct?.category ?? null,
  ...(ANDERE_WINKELS_AAN ? { product_store: ahProduct?.store ?? null, product_url: ahProduct?.url ?? null } : {}),
});

/** Al verwijderde boodschappen opnieuw opslaan zoals ze waren, met dezelfde id en plek. */
const zetRijenTerug = async (userId: string, items: GroceryItem[]) => {
  const rows = items.map((item) => ({
    ...newRow(userId, item.name, item.fromRecipe, item),
    ...ahKolommen(item),
    id: item.id,
    checked: item.checked,
    ...(item.createdAt ? { created_at: item.createdAt } : {}),
  }));
  if (!(await saveGroceryChange({ kind: 'insert', rows }))) throw new Error('Restore refused');
};

// Kept changes laid over a list from the server, so they do not flicker away before they are sent.
const withPendingChanges = (items: GroceryItem[], changes: GroceryChange[], userId: string): GroceryItem[] =>
  changes.reduce((list, change) => {
    if (change.kind === 'insert') {
      const added = change.rows.filter((row) => row.user_id === userId && !list.some((i) => i.id === row.id));
      return [...list, ...added.map(rowToItem)];
    }
    if (change.kind === 'delete') return list.filter((i) => !change.ids.includes(i.id));
    return list.map((i) => {
      if (!change.ids.includes(i.id)) return i;
      return {
        ...i,
        ...(change.patch.checked !== undefined ? { checked: change.patch.checked } : {}),
        ...(change.patch.name !== undefined ? { name: change.patch.name } : {}),
        ...(change.patch.note !== undefined ? { note: change.patch.note } : {}),
        ...(change.patch.photo !== undefined ? { photo: change.patch.photo } : {}),
        ...(change.patch.store !== undefined ? { store: change.patch.store } : {}),
      };
    });
  }, items);

export type GroceryDetails = { note?: string | null; photo?: string | null; store?: string | null };

interface UseGroceryItemsOptions {
  userId?: string | null;
}

export const useGroceryItems = ({ userId }: UseGroceryItemsOptions = {}) => {
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  // Per product wat jullie de vorige keer kozen (winkel, notitie, foto).
  const geheugen = useRef(new Map<string, Herinnering>());
  const itemsRef = useRef<GroceryItem[]>([]);
  itemsRef.current = groceryItems;

  useEffect(() => {
    geheugen.current = new Map();
    if (!userId) return;
    try {
      const bewaard = localStorage.getItem(geheugenKey(userId));
      if (bewaard) geheugen.current = new Map(JSON.parse(bewaard) as [string, Herinnering][]);
    } catch { /* geen geheugen op dit toestel; de server vult het zo */ }
    void supabase.from('item_memory').select('sleutel, store, note, photo').eq('user_id', userId).then(({ data, error }) => {
      if (error || !data) return;
      geheugen.current = new Map(data.map((r) => [r.sleutel, { store: r.store, note: r.note, photo: r.photo }]));
      try { localStorage.setItem(geheugenKey(userId), JSON.stringify([...geheugen.current])); } catch { /* vol of geblokkeerd */ }
    });
  }, [userId]);

  /** Wat er de vorige keer bij dit product hoorde, voor op een nieuwe regel. */
  const herinnering = useCallback((name: string): Herinnering | undefined => geheugen.current.get(sleutelVan(name)), []);

  const onthoud = useCallback((name: string, h: Herinnering) => {
    if (!userId) return;
    const sleutel = sleutelVan(name);
    if (!sleutel) return;
    if (isLeeg(h)) geheugen.current.delete(sleutel); else geheugen.current.set(sleutel, h);
    try { localStorage.setItem(geheugenKey(userId), JSON.stringify([...geheugen.current])); } catch { /* vol of geblokkeerd */ }
    // Onthouden is een gemak; lukt het niet (geen bereik), dan blijft de lijst gewoon werken.
    const verzoek = isLeeg(h)
      ? supabase.from('item_memory').delete().eq('user_id', userId).eq('sleutel', sleutel)
      : supabase.from('item_memory').upsert({ user_id: userId, sleutel, ...h, updated_at: new Date().toISOString() });
    void verzoek.then(({ error }) => { if (error) console.warn('Onthouden lukte niet:', error.message); });
  }, [userId]);

  const reload = useCallback(async () => {
    if (!userId) return;
    // Send what was kept without signal first, so the list from the server already includes it.
    await flushGroceryChanges();
    const { data, error } = await supabase
      .from('grocery_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    // No connection: keep showing the list this device has.
    if (!error && data) setGroceryItems(withPendingChanges(data.map(toGroceryItem), pendingGroceryChanges(), userId));
    setLoading(false);
  }, [userId]);

  // Load items: the stored list right away, then the one from the server
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    const cached = readCachedList(userId);
    if (cached) {
      setGroceryItems(cached);
      setLoading(false);
    }
    void reload();
  }, [userId, reload]);

  // Keep the stored copy current
  useEffect(() => {
    if (userId && !loading) writeCachedList(userId, groceryItems);
  }, [userId, loading, groceryItems]);

  // Back online: send the kept changes and catch up on what others changed meanwhile
  useEffect(() => {
    const catchUp = () => { void reload(); };
    window.addEventListener('online', catchUp);
    return () => window.removeEventListener('online', catchUp);
  }, [reload]);

  // Real-time subscription
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`grocery-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'grocery_items', filter: `user_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const item = toGroceryItem(payload.new as GroceryRow);
            setGroceryItems((prev) => (prev.find((i) => i.id === item.id) ? prev : [...prev, item]));
          } else if (payload.eventType === 'UPDATE') {
            const item = toGroceryItem(payload.new as GroceryRow);
            setGroceryItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
          } else if (payload.eventType === 'DELETE') {
            setGroceryItems((prev) => prev.filter((i) => i.id !== (payload.old as any).id));
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId]);

  const addGroceryItem = useCallback(async (name: string, fromRecipe?: string) => {
    if (!userId) return;
    // Zet de nieuwe rij zelf in de lijst in plaats van te wachten op de
    // realtime-melding; die kan uitblijven of traag zijn. De subscriptie
    // hierboven slaat een dubbele id over.
    const row = newRow(userId, name, fromRecipe, herinnering(name));
    setGroceryItems((prev) => [...prev, rowToItem(row)]);
    if (!(await saveGroceryChange({ kind: 'insert', rows: [row] }))) {
      setGroceryItems((prev) => prev.filter((i) => i.id !== row.id));
      toast.error(t("Toevoegen lukte niet. Probeer het opnieuw."));
      return;
    }
    // Wat de voorraad er zelf op zet, meldt de voorraad al ('… is op').
    if (fromRecipe !== 'je voorraad') meldToegevoegd([name]);
  }, [userId, herinnering]);

  /**
   * Meerdere tegelijk, uit snel invoeren: één keer opslaan, één seintje. Een
   * winkel die je zelf noemde wint; anders geldt wat er onthouden is.
   */
  const addGroceryItems = useCallback(async (items: { name: string; store?: string | null }[]): Promise<boolean> => {
    if (!userId) return false;
    const rows = items
      .map((item) => ({ ...item, name: item.name.trim() }))
      .filter((item) => item.name)
      .map(({ name, store }) => {
        const h = herinnering(name);
        return newRow(userId, name, undefined, { ...h, ...(store !== undefined ? { store } : {}) });
      });
    if (rows.length === 0) return true;
    setGroceryItems((prev) => [...prev, ...rows.map(rowToItem)]);
    if (!(await saveGroceryChange({ kind: 'insert', rows }))) {
      setGroceryItems((prev) => prev.filter((i) => !rows.some((row) => row.id === i.id)));
      toast.error(t("Toevoegen lukte niet. Probeer het opnieuw."));
      return false;
    }
    meldToegevoegd(rows.map((row) => row.name));
    return true;
  }, [userId, herinnering]);

  const toggleGroceryItem = useCallback(async (id: string) => {
    const item = groceryItems.find((i) => i.id === id);
    if (!item) return;
    setGroceryItems((prev) => prev.map((i) => i.id === id ? { ...i, checked: !i.checked } : i));
    await saveGroceryChange({ kind: 'update', ids: [id], patch: { checked: !item.checked } });
  }, [groceryItems]);

  // Sets the state explicitly, so an undo from a toast never flips it the wrong way.
  const setGroceryItemChecked = useCallback(async (id: string, checked: boolean) => {
    setGroceryItems((prev) => prev.map((i) => i.id === id ? { ...i, checked } : i));
    await saveGroceryChange({ kind: 'update', ids: [id], patch: { checked } });
  }, []);

  const removeGroceryItem = useCallback((id: string) => {
    const index = groceryItems.findIndex((i) => i.id === id);
    const item = groceryItems[index];
    if (!item || !userId) return;
    deleteWithUndo({
      message: t('“{0}” verwijderd', [item.name]),
      remove: () => setGroceryItems((prev) => prev.filter((i) => i.id !== id)),
      restore: () => setGroceryItems((prev) => (
        prev.some((i) => i.id === id) ? prev : [...prev.slice(0, index), item, ...prev.slice(index)]
      )),
      commit: async () => {
        if (!(await saveGroceryChange({ kind: 'delete', ids: [id] }))) throw new Error('Delete refused');
      },
      terugzetten: () => zetRijenTerug(userId, [item]),
    });
  }, [userId, groceryItems]);

  const clearCheckedItems = useCallback(() => {
    if (!userId) return;
    const checkedItems = groceryItems.filter((i) => i.checked);
    if (checkedItems.length === 0) return;
    const checkedIds = checkedItems.map((i) => i.id);
    deleteWithUndo({
      message: checkedItems.length === 1
        ? t('“{0}” opgeruimd', [checkedItems[0].name])
        : t('{0} boodschappen opgeruimd', [checkedItems.length]),
      veel: true,
      remove: () => setGroceryItems((prev) => prev.filter((i) => !checkedIds.includes(i.id))),
      restore: () => setGroceryItems((prev) => [...prev, ...checkedItems.filter((c) => !prev.some((i) => i.id === c.id))]),
      commit: async () => {
        if (!(await saveGroceryChange({ kind: 'delete', ids: checkedIds }))) throw new Error('Delete refused');
      },
      terugzetten: () => zetRijenTerug(userId, checkedItems),
    });
  }, [userId, groceryItems]);

  const clearAllItems = useCallback(async () => {
    if (!userId) return;
    // The items on screen, by id, so clearing also works without signal.
    const cleared = groceryItems;
    const ids = cleared.map((i) => i.id);
    if (ids.length === 0) return;
    deleteWithUndo({
      message: ids.length === 1 ? t('“{0}” verwijderd', [cleared[0].name]) : t('Lijst leeggemaakt, {0} boodschappen weg', [ids.length]),
      veel: true,
      remove: () => setGroceryItems((prev) => prev.filter((i) => !ids.includes(i.id))),
      // Wat er intussen bij kwam blijft staan; de oude lijst komt ervoor terug.
      restore: () => setGroceryItems((prev) => [...cleared.filter((c) => !prev.some((i) => i.id === c.id)), ...prev]),
      commit: async () => {
        if (!(await saveGroceryChange({ kind: 'delete', ids }))) throw new Error('Delete refused');
      },
      terugzetten: () => zetRijenTerug(userId, cleared),
    });
  }, [userId, groceryItems]);

  const addRecipeToGroceryList = useCallback(async (ingredients: string[], recipeName: string): Promise<boolean> => {
    if (!userId) return false;
    const rows = ingredients.map((ing) => newRow(userId, ing, recipeName, herinnering(ing)));
    if (rows.length === 0) return true;
    setGroceryItems((prev) => [...prev, ...rows.map(rowToItem)]);
    const saved = await saveGroceryChange({ kind: 'insert', rows });
    if (!saved) setGroceryItems((prev) => prev.filter((i) => !rows.some((row) => row.id === i.id)));
    else meldToegevoegd(ingredients);
    return saved;
  }, [userId, herinnering]);

  const mergeDuplicateItems = useCallback(async () => {
    if (!userId) return;

    // Parse quantity from item name, e.g. "2 bananen" -> { qty: 2, base: "bananen" }
    const parseItem = (name: string): { qty: number | null; base: string } => {
      const match = name.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/);
      if (match) {
        return { qty: parseFloat(match[1].replace(',', '.')), base: match[2].toLowerCase().trim() };
      }
      return { qty: null, base: name.toLowerCase().trim() };
    };

    const uncheckedItems = groceryItems.filter((i) => !i.checked);
    const groups = new Map<string, { items: typeof uncheckedItems; totalQty: number | null }>();

    for (const item of uncheckedItems) {
      const { qty, base } = parseItem(item.name);
      const existing = groups.get(base);
      if (existing) {
        existing.items.push(item);
        if (qty !== null && existing.totalQty !== null) {
          existing.totalQty += qty;
        }
      } else {
        groups.set(base, { items: [item], totalQty: qty });
      }
    }

    const idsToDelete: string[] = [];
    const updates: { id: string; name: string }[] = [];

    for (const [base, group] of groups) {
      if (group.items.length <= 1) continue;

      const keepItem = group.items[0];
      const removeItems = group.items.slice(1);
      idsToDelete.push(...removeItems.map((i) => i.id));

      if (group.totalQty !== null) {
        // Items had quantities -> sum them
        const newName = `${group.totalQty % 1 === 0 ? group.totalQty : group.totalQty.toFixed(1)} ${base}`;
        updates.push({ id: keepItem.id, name: newName });
      }
      // Items without quantities -> just remove duplicates, keep one as-is
    }

    if (idsToDelete.length === 0) {
      toast(t('Geen dubbele boodschappen gevonden'));
      return;
    }

    // Zoals ze waren, om terug te zetten: de weggehaalde regels en de oude namen.
    const before = groceryItems.filter((i) => idsToDelete.includes(i.id) || updates.some((u) => u.id === i.id));

    deleteWithUndo({
      message: idsToDelete.length === 1 ? t('1 dubbele samengevoegd') : t('{0} dubbele samengevoegd', [idsToDelete.length]),
      remove: () => setGroceryItems((prev) => {
        let updated = prev.filter((i) => !idsToDelete.includes(i.id));
        for (const upd of updates) {
          updated = updated.map((i) => (i.id === upd.id ? { ...i, name: upd.name, price: null, ahProduct: null } : i));
        }
        return updated;
      }),
      restore: () => setGroceryItems((prev) => [
        ...prev.map((i) => before.find((b) => b.id === i.id) ?? i),
        ...before.filter((b) => !prev.some((i) => i.id === b.id)),
      ]),
      commit: async () => {
        if (!(await saveGroceryChange({ kind: 'delete', ids: idsToDelete }))) throw new Error('Delete refused');
        for (const upd of updates) {
          await saveGroceryChange({ kind: 'update', ids: [upd.id], patch: { name: upd.name, ...CLEARED_AH_MATCH } });
        }
      },
      terugzetten: async () => {
        await zetRijenTerug(userId, before.filter((i) => idsToDelete.includes(i.id)));
        for (const item of before.filter((i) => updates.some((u) => u.id === i.id))) {
          await saveGroceryChange({ kind: 'update', ids: [item.id], patch: { name: item.name, ...ahKolommen(item) } });
        }
      },
    });
  }, [userId, groceryItems]);

  /** Naam wijzigen. De AH-koppeling gaat eraf: die hoorde bij de oude naam. */
  const renameGroceryItem = useCallback(async (id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setGroceryItems((prev) => prev.map((i) => (
      i.id === id ? { ...i, name: clean, price: null, priceBefore: null, ahProduct: null, priceCheckedAt: undefined } : i
    )));
    await saveGroceryChange({ kind: 'update', ids: [id], patch: { name: clean, ...CLEARED_AH_MATCH } });
  }, []);

  /**
   * Aantal wijzigen zonder dat de rest verloren gaat. Met AH-product is het
   * aantal pakken: prijs schaalt mee, product blijft. Zonder AH-product staat
   * het aantal in de naam ("2 bananen").
   */
  const setGroceryItemCount = useCallback(async (id: string, count: number) => {
    const item = groceryItems.find((i) => i.id === id);
    if (!item) return;
    const next = Math.min(Math.max(Math.round(count), 1), MAX_COUNT);

    if (item.ahProduct) {
      const was = Math.max(1, item.ahProduct.quantity);
      if (next === was) return;
      const { price, priceBefore } = item.price != null
        ? prijsVoorAantal(stukVan(item), next)
        : { price: null, priceBefore: null };
      setGroceryItems((prev) => prev.map((i) => (
        i.id === id && i.ahProduct ? { ...i, price, priceBefore, ahProduct: { ...i.ahProduct, quantity: next } } : i
      )));
      await saveGroceryChange({ kind: 'update', ids: [id], patch: { ah_quantity: next, price, price_before: priceBefore } });
      return;
    }

    const name = withCount(item.name, next);
    if (name === item.name) return;
    setGroceryItems((prev) => prev.map((i) => (i.id === id ? { ...i, name } : i)));
    await saveGroceryChange({ kind: 'update', ids: [id], patch: { name } });
  }, [groceryItems]);

  /** Notitie, foto ("dit merk") en winkel. Leeg of null haalt het weg. */
  const setGroceryItemDetails = useCallback(async (id: string, details: GroceryDetails) => {
    const patch: GroceryDetails = {};
    if (details.note !== undefined) patch.note = details.note?.trim().slice(0, 120) || null;
    if (details.photo !== undefined) patch.photo = details.photo || null;
    if (details.store !== undefined) patch.store = details.store?.trim().slice(0, 30) || null;
    setGroceryItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    if (!(await saveGroceryChange({ kind: 'update', ids: [id], patch }))) {
      toast.error(t("Opslaan lukte niet. Probeer het opnieuw."));
      return;
    }
    // De volgende keer dat dit product op de lijst komt, staat het er meteen goed op.
    const item = itemsRef.current.find((i) => i.id === id);
    if (item) {
      onthoud(item.name, {
        store: patch.store !== undefined ? patch.store ?? null : item.store ?? null,
        note: patch.note !== undefined ? patch.note ?? null : item.note ?? null,
        photo: patch.photo !== undefined ? patch.photo ?? null : item.photo ?? null,
      });
    }
  }, [onthoud]);

  const updateGroceryItemPrice = useCallback(async (id: string, price: number | null) => {
    setGroceryItems((prev) => prev.map((i) => (i.id === id ? { ...i, price } : i)));
    await supabase.from('grocery_items').update({ price }).eq('id', id);
  }, []);

  const applyAhMatches = useCallback(async (found: AhMatch[], unmatchedIds: string[] = []) => {
    if (found.length === 0 && unmatchedIds.length === 0) return;
    const matches = found.map((m) => (m.priceBefore != null
      ? { ...m, bonusMechanism: null }
      : { ...m, ...prijsVoorAantal({ price: m.unitPrice, bonusMechanism: m.bonusMechanism }, m.quantity) }));
    const byItem = new Map(matches.map((m) => [m.itemId, m]));
    const unmatched = new Set(unmatchedIds);
    const checkedAt = new Date().toISOString();
    setGroceryItems((prev) => prev.map((i) => {
      // Marked as searched, so the list can say "Kies zelf · Zoek bij AH".
      if (unmatched.has(i.id)) return { ...i, price: null, priceBefore: null, ahProduct: null, priceCheckedAt: checkedAt };
      const match = byItem.get(i.id);
      if (!match) return i;
      return {
        ...i,
        price: match.price,
        priceBefore: match.priceBefore ?? null,
        priceCheckedAt: checkedAt,
        ahProduct: {
          id: match.productId,
          store: match.store && match.store !== 'AH' ? match.store : null,
          url: match.store && match.store !== 'AH' ? match.productUrl : null,
          title: match.title,
          unitSize: match.unitSize,
          quantity: match.quantity,
          imageUrl: match.imageUrl,
          isBonus: match.isBonus,
          bonusMechanism: match.bonusMechanism,
          category: match.category || null,
        },
      };
    }));
    await Promise.all([
      ...matches.map((m) => supabase.from('grocery_items').update({
      price: m.price,
      price_before: m.priceBefore ?? null,
      ah_product_id: m.productId,
      ah_product_title: m.title,
      ah_unit_size: m.unitSize,
      ah_quantity: m.quantity,
      ah_image_url: m.imageUrl,
      ah_is_bonus: m.isBonus,
      ah_bonus_mechanism: m.bonusMechanism,
      ah_category: m.category || null,
      // AH schrijft deze kolommen niet zolang Jumbo en Dirk uit staan: dan bestaan ze nog niet.
      ...(ANDERE_WINKELS_AAN
        ? { product_store: m.store && m.store !== 'AH' ? m.store : null, product_url: m.store && m.store !== 'AH' ? m.productUrl : null }
        : {}),
      price_checked_at: checkedAt,
      }).eq('id', m.itemId)),
      ...(unmatchedIds.length > 0
        ? [supabase.from('grocery_items').update({ ...CLEARED_AH_MATCH, price_checked_at: checkedAt }).in('id', unmatchedIds)]
        : []),
    ]);
  }, []);

  return {
    groceryItems,
    loading,
    addGroceryItem,
    addGroceryItems,
    herinnering,
    toggleGroceryItem,
    removeGroceryItem,
    clearCheckedItems,
    clearAllItems,
    setGroceryItemChecked,
    addRecipeToGroceryList,
    mergeDuplicateItems,
    renameGroceryItem,
    setGroceryItemCount,
    setGroceryItemDetails,
    updateGroceryItemPrice,
    applyAhMatches,
  };
};
