import { assertEquals } from 'jsr:@std/assert@1';
import { bouwIndex, voordeel, zoekTreffers } from './match.ts';

let id = 0;
const product = (title: string, category = 'Zuivel, eieren') =>
  ({ product_id: ++id, title, category, mechanism: '25% korting', price: 1, price_before: 1.5 });

const bonus = [
  product('Philadelphia Knoflook & fijne kruiden'),
  product('Almhof Volle kwark citroen'),
  product("Ben & Jerry's Peanut butter cup", 'Diepvries'),
  product('AH Rauwkost paprika', 'Groente, aardappelen'),
  product('AH Griekse yoghurt'),
  product('AH Citroenen', 'Fruit'),
  product('AH Boterbonen', 'Soepen, sauzen, kruiden, olie'),
];
const index = bouwIndex(bonus);
const titel = (ingredient: string) => zoekTreffers([ingredient], index)[0]?.kandidaten[0].title ?? null;

Deno.test('een smaak is geen product', () => {
  assertEquals(titel('garlic bulb'), null);
  assertEquals(titel('1/2 tsp garlic powder'), null);
  assertEquals(titel('vegan butter'), null);
  assertEquals(titel('1/2 tsp red pepper flakes'), null);
});

Deno.test('het product zelf wint nog steeds', () => {
  assertEquals(titel('lemon'), 'AH Citroenen');
  assertEquals(titel('butter beans'), 'AH Boterbonen');
  assertEquals(titel('200 g greek yoghurt'), 'AH Griekse yoghurt');
  assertEquals(titel('1 red pepper'), 'AH Rauwkost paprika');
});

Deno.test('meer kandidaten per ingrediënt, hoogstens vijf', () => {
  const kazen = bouwIndex([
    product('AH Filet americain oude kaas', 'Vleeswaren'),
    ...['Cheddar', 'Pasta', 'Pizza', 'Gratin', 'Goudse', 'Tosti'].map((soort) => product(`AH ${soort} geraspte kaas`, 'Kaas')),
  ]);
  const kandidaten = zoekTreffers(['100 g geraspte kaas'], kazen)[0].kandidaten.map((k) => k.title);
  assertEquals(kandidaten.length, 5);
  assertEquals(kandidaten.includes('AH Cheddar geraspte kaas'), true);
});

Deno.test('voordeel per stuk uit de kortingsvorm', () => {
  const van = (mechanism: string | null, price: number | null, price_before: number | null) => voordeel({ mechanism, price, price_before });
  assertEquals(van('1 + 1 GRATIS', null, 3.3), { perStuk: 1.65, vanaf: 2 });
  assertEquals(van('2 + 3 gratis', null, 10), { perStuk: 6, vanaf: 5 });
  assertEquals(van('3 VOOR 5.00', null, 2.29), { perStuk: 0.62, vanaf: 3 });
  assertEquals(van('2E HALVE PRIJS', null, 4), { perStuk: 1, vanaf: 2 });
  assertEquals(van('VOOR 2.99', 2.99, 4.59), { perStuk: 1.6, vanaf: 1 });
  assertEquals(van('100 GRAM VOOR 1.99', 1.99, 3.39), { perStuk: 1.4, vanaf: 1 });
  assertEquals(van('BONUS', 1.99, null), { perStuk: 0, vanaf: 1 });
  assertEquals(van('2 VOOR 5.00', null, 2.29), { perStuk: 0, vanaf: 2 });
});
