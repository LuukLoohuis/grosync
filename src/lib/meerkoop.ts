import type { GroceryItem } from '@/types';

interface Stuk {
  price: number;
  priceBefore?: number | null;
  /** De actietekst van de winkel, zoals "1 + 1 gratis". */
  bonusMechanism?: string | null;
}

const rond = (bedrag: number) => Math.round(bedrag * 100) / 100;

/**
 * Hoeveel stuks je voor de actie nodig hebt en wat die samen kosten. Leest dezelfde
 * teksten als voordeel() in ah-bonus/match.ts, maar die rondt per stuk af: dan
 * kosten 3 voor 5.00 samen 5,01.
 */
const meerkoop = (tekst: string | null | undefined, stukprijs: number) => {
  const vorm = (tekst ?? '').toLowerCase().replace(',', '.');
  const gratis = vorm.match(/(\d+)\s*\+\s*(\d+)\s*gratis/);
  if (gratis) return { stuks: Number(gratis[1]) + Number(gratis[2]), samen: Number(gratis[1]) * stukprijs };
  const voor = vorm.match(/^(\d+)\s*voor\s*(\d+(?:\.\d+)?)/);
  if (voor) return { stuks: Number(voor[1]), samen: Number(voor[2]) };
  if (/2e\s*halve\s*prijs/.test(vorm)) return { stuks: 2, samen: 1.5 * stukprijs };
  return null;
};

/**
 * Wat zoveel stuks kosten, met en zonder bonus. AH geeft bij meerkoop geen
 * actieprijs, alleen de tekst; gaf de winkel wel een prijs, dan geldt die.
 */
export const prijsVoorAantal = ({ price, priceBefore, bonusMechanism }: Stuk, aantal: number) => {
  const gewoon = rond(price * aantal);
  if (priceBefore != null) return { price: gewoon, priceBefore: rond(priceBefore * aantal) };
  const actie = meerkoop(bonusMechanism, price);
  const metActie = actie
    ? rond(Math.floor(aantal / actie.stuks) * actie.samen + (aantal % actie.stuks) * price)
    : gewoon;
  return metActie < gewoon ? { price: metActie, priceBefore: gewoon } : { price: gewoon, priceBefore: null };
};

/** Terug van een regel naar één stuk. Bij meerkoop is dat de volle prijs, niet het gemiddelde. */
export const stukVan = ({ price, priceBefore, ahProduct }: Pick<GroceryItem, 'price' | 'priceBefore' | 'ahProduct'>): Stuk => {
  const aantal = Math.max(1, ahProduct?.quantity ?? 1);
  const bonusMechanism = ahProduct?.bonusMechanism ?? null;
  if (bonusMechanism) return { price: (priceBefore ?? price ?? 0) / aantal, priceBefore: null, bonusMechanism };
  return { price: (price ?? 0) / aantal, priceBefore: priceBefore != null ? priceBefore / aantal : null, bonusMechanism };
};
