import { taal, type Taal } from '@/lib/i18n';

const SLEUTEL = 'couplecart-nederlandse-winkels';

/** Je eigen keuze wint. Anders aan voor wie Nederlands leest of in Nederland zit, zoals expats. */
export const winkelsStandaard = (bewaard: string | null, taalNu: Taal, tijdzone: string): boolean => {
  if (bewaard === 'aan' || bewaard === 'uit') return bewaard === 'aan';
  return taalNu === 'nl' || tijdzone === 'Europe/Amsterdam';
};

const lees = (): boolean => {
  let bewaard: string | null = null;
  try {
    bewaard = localStorage.getItem(SLEUTEL);
  } catch {
    // Geen opslag: dan de standaard.
  }
  return winkelsStandaard(bewaard, taal(), Intl.DateTimeFormat().resolvedOptions().timeZone);
};

/** Prijzen, bonus en mandje van AH, Jumbo en Dirk. Eén keer bij het laden gelezen; wisselen herlaadt, net als de taal. */
export const WINKELS_AAN = lees();

export const setWinkels = (aan: boolean) => {
  if (aan === WINKELS_AAN) return;
  try {
    localStorage.setItem(SLEUTEL, aan ? 'aan' : 'uit');
  } catch {
    // Zonder opslag kan de keuze niet bewaard worden.
    return;
  }
  window.location.reload();
};
