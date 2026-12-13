import type { PlusPlan } from '@/services/plusApi';

/**
 * Onthoudt dat iemand een Cart Club wilde starten, over de accountstap en
 * Stripe heen. localStorage, want de bevestigingslink uit de mail opent vaak in
 * een andere tab. Gekoppeld aan de gebruiker: een gast houdt zijn id als hij
 * een account maakt, dus een ander account op dit toestel merkt er niets van.
 */
export type ClubStap = 'account' | 'betaling';

interface ClubIntentie {
  userId: string;
  stap: ClubStap;
  plan: PlusPlan;
  sinds: number;
}

const SLEUTEL = 'couplecart-club-intentie';
const GELDIG_MS = 24 * 60 * 60 * 1000;

const lees = (): ClubIntentie | null => {
  try {
    const waarde = JSON.parse(localStorage.getItem(SLEUTEL) ?? 'null') as ClubIntentie | null;
    return waarde && typeof waarde === 'object' ? waarde : null;
  } catch {
    return null;
  }
};

export const wisClubIntentie = () => {
  try {
    localStorage.removeItem(SLEUTEL);
  } catch {
    // Geen opslag, dan staat er ook niets.
  }
};

export const bewaarClubIntentie = (userId: string, stap: ClubStap, plan: PlusPlan, nu = Date.now()) => {
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify({ userId, stap, plan, sinds: nu } satisfies ClubIntentie));
  } catch {
    // Zonder opslag moet je straks zelf weer naar Cart Club.
  }
};

/** Leest en wist: het gekozen plan als deze gebruiker bij deze stap was, anders null. */
export const neemClubIntentie = (userId: string | null, stap: ClubStap, nu = Date.now()): PlusPlan | null => {
  const intentie = lees();
  if (!intentie) return null;
  if (!(nu - intentie.sinds < GELDIG_MS)) { wisClubIntentie(); return null; }
  if (intentie.userId !== userId || intentie.stap !== stap) return null;
  wisClubIntentie();
  return intentie.plan === 'maand' ? 'maand' : 'jaar';
};
