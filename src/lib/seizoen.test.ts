import { describe, expect, it } from 'vitest';
import { heeftSeizoensproduct, seizoensMaand } from './seizoen';
import { SEIZOENSRECEPTEN, seizoensreceptenVoor } from './seizoensrecepten';

const december = new Date(2026, 11, 24);

describe('seizoensMaand', () => {
  it('schuift een half jaar op het zuidelijk halfrond', () => {
    expect(seizoensMaand(december, 'Europe/Amsterdam')).toBe(12);
    expect(seizoensMaand(december, 'Australia/Sydney')).toBe(6);
    expect(seizoensMaand(new Date(2026, 6, 1), 'Pacific/Auckland')).toBe(1);
  });
});

describe('heeftSeizoensproduct', () => {
  it('herkent verse groente in het Nederlands en Engels', () => {
    expect(heeftSeizoensproduct(['300 g boerenkool'], 12)).toBe(true);
    expect(heeftSeizoensproduct(['200 g kale, chopped'], 12)).toBe(true);
    expect(heeftSeizoensproduct(['300 g boerenkool'], 7)).toBe(false);
  });

  it('telt blik, puree en kruiden niet mee', () => {
    expect(heeftSeizoensproduct(['1 blik tomaten', '2 el tomatenpuree', '1 tsp smoked paprika', 'cherrytomaten'], 8)).toBe(false);
    expect(heeftSeizoensproduct(['4 tomaten'], 8)).toBe(true);
  });
});

describe('seizoensreceptenVoor', () => {
  it('geeft drie gerechten met elk een andere groente, en morgen andere', () => {
    const vandaag = seizoensreceptenVoor(december, 12, 'nl');
    const morgen = seizoensreceptenVoor(new Date(2026, 11, 25), 12, 'nl');
    const product = (id: string) => SEIZOENSRECEPTEN.find((r) => r.id === id)?.product;
    expect(new Set(vandaag.map((r) => product(r.id))).size).toBe(3);
    expect(morgen.some((r) => vandaag.some((v) => v.id === r.id))).toBe(false);
  });

  it('is leeg als er niets van in het seizoen is', () => {
    expect(seizoensreceptenVoor(new Date(2026, 5, 1), 6, 'nl')).toEqual([]);
  });

  it('heeft in beide talen evenveel ingrediënten, met de seizoensgroente erin', () => {
    for (const recept of SEIZOENSRECEPTEN) {
      expect(recept.en.ingredients).toHaveLength(recept.nl.ingredients.length);
      expect(heeftSeizoensproduct(recept.nl.ingredients, 1)).toBe(true);
      expect(heeftSeizoensproduct(recept.en.ingredients, 1)).toBe(true);
    }
  });
});
