import { beforeEach, describe, expect, it } from 'vitest';
import { bewaarClubIntentie, neemClubIntentie, wisClubIntentie } from './clubIntentie';

const UUR = 60 * 60 * 1000;

describe('clubIntentie', () => {
  beforeEach(() => localStorage.clear());

  it('geeft het gekozen plan één keer terug', () => {
    bewaarClubIntentie('a', 'account', 'maand');
    expect(neemClubIntentie('a', 'account')).toBe('maand');
    expect(neemClubIntentie('a', 'account')).toBeNull();
  });

  it('laat een andere stap of gebruiker met rust', () => {
    bewaarClubIntentie('a', 'betaling', 'jaar');
    expect(neemClubIntentie('a', 'account')).toBeNull();
    expect(neemClubIntentie('b', 'betaling')).toBeNull();
    expect(neemClubIntentie(null, 'betaling')).toBeNull();
    expect(neemClubIntentie('a', 'betaling')).toBe('jaar');
  });

  it('verloopt na een dag', () => {
    bewaarClubIntentie('a', 'account', 'jaar', 0);
    expect(neemClubIntentie('a', 'account', 25 * UUR)).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('kan tegen kapotte opslag en wissen', () => {
    localStorage.setItem('couplecart-club-intentie', '{stuk');
    expect(neemClubIntentie('a', 'account')).toBeNull();
    bewaarClubIntentie('a', 'account', 'jaar');
    wisClubIntentie();
    expect(neemClubIntentie('a', 'account')).toBeNull();
  });
});
