import { describe, expect, it } from 'vitest';
import { prijsVoorAantal, stukVan } from '@/lib/meerkoop';

const ah = (price: number, bonusMechanism: string | null) => ({ price, priceBefore: null, bonusMechanism });

describe('prijsVoorAantal', () => {
  it('1 + 1 gratis: ook een veelvoud met rest', () => {
    const cola = ah(3.3, '1 + 1 GRATIS');
    expect(prijsVoorAantal(cola, 2)).toEqual({ price: 3.3, priceBefore: 6.6 });
    expect(prijsVoorAantal(cola, 3)).toEqual({ price: 6.6, priceBefore: 9.9 });
    expect(prijsVoorAantal(cola, 4)).toEqual({ price: 6.6, priceBefore: 13.2 });
  });

  it('2 + 1 gratis', () => {
    const pasta = ah(1.5, '2 + 1 gratis');
    expect(prijsVoorAantal(pasta, 3)).toEqual({ price: 3, priceBefore: 4.5 });
    expect(prijsVoorAantal(pasta, 5)).toEqual({ price: 6, priceBefore: 7.5 });
  });

  it('X voor Y: precies het bedrag van de actie, met punt of komma', () => {
    expect(prijsVoorAantal(ah(2.29, '3 VOOR 5.00'), 3)).toEqual({ price: 5, priceBefore: 6.87 });
    expect(prijsVoorAantal(ah(2.29, '3 voor 5,00'), 4)).toEqual({ price: 7.29, priceBefore: 9.16 });
  });

  it('2e halve prijs', () => {
    expect(prijsVoorAantal(ah(4, '2E HALVE PRIJS'), 2)).toEqual({ price: 6, priceBefore: 8 });
    expect(prijsVoorAantal(ah(4, '2E HALVE PRIJS'), 3)).toEqual({ price: 10, priceBefore: 12 });
  });

  it('te weinig stuks: de gewone prijs, geen voordeel', () => {
    expect(prijsVoorAantal(ah(3.3, '1 + 1 gratis'), 1)).toEqual({ price: 3.3, priceBefore: null });
    expect(prijsVoorAantal(ah(1.5, '2 + 1 gratis'), 2)).toEqual({ price: 3, priceBefore: null });
    expect(prijsVoorAantal(ah(2.29, '3 voor 5.00'), 2)).toEqual({ price: 4.58, priceBefore: null });
    expect(prijsVoorAantal(ah(4, '2e halve prijs'), 1)).toEqual({ price: 4, priceBefore: null });
  });

  it('een actie die duurder is dan los telt niet', () => {
    expect(prijsVoorAantal(ah(2.29, '2 voor 5.00'), 2)).toEqual({ price: 4.58, priceBefore: null });
  });

  it('gaf de winkel zelf een actieprijs, dan geldt die', () => {
    expect(prijsVoorAantal({ price: 1.99, priceBefore: 3, bonusMechanism: '2e halve prijs' }, 2)).toEqual({ price: 3.98, priceBefore: 6 });
    expect(prijsVoorAantal(ah(1.25, null), 2)).toEqual({ price: 2.5, priceBefore: null });
  });
});

describe('stukVan', () => {
  const regel = (quantity: number, price: number, priceBefore: number | null, bonusMechanism: string | null) => ({
    price, priceBefore,
    ahProduct: { id: 1, title: 'x', unitSize: null, quantity, imageUrl: null, isBonus: true, bonusMechanism, category: null },
  });

  it('een ander aantal op de lijst: de actie gaat aan en weer uit', () => {
    const een = regel(1, 3.3, null, '1 + 1 gratis');
    expect(prijsVoorAantal(stukVan(een), 2)).toEqual({ price: 3.3, priceBefore: 6.6 });
    const drie = regel(3, 6.6, 9.9, '1 + 1 gratis');
    expect(prijsVoorAantal(stukVan(drie), 4)).toEqual({ price: 6.6, priceBefore: 13.2 });
    expect(prijsVoorAantal(stukVan(drie), 1)).toEqual({ price: 3.3, priceBefore: null });
  });

  it('gewone bonus schaalt mee met het aantal', () => {
    expect(prijsVoorAantal(stukVan(regel(2, 3.98, 6, null)), 3)).toEqual({ price: 5.97, priceBefore: 9 });
  });
});
