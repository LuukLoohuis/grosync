import type { Recipe } from '@/types';
import { taal, type Taal } from '@/lib/i18n';
import { isInSeizoen, seizoensMaand, type SeizoensProduct } from '@/lib/seizoen';

type Tekst = Required<Pick<Recipe, 'name' | 'description' | 'ingredients' | 'instructions'>>;

interface SeizoensRecept extends Record<Taal, Tekst> {
  id: string;
  /** Bepaalt in welke maanden het recept meedoet. */
  product: SeizoensProduct;
}

// De volgorde telt: elke dag staan er drie op rij in beeld, dus zet niet twee
// keer dezelfde groente bij elkaar. Hoeveelheden zijn voor twee personen.
export const SEIZOENSRECEPTEN: SeizoensRecept[] = [
  {
    id: 'seizoen-boerenkoolstamppot',
    product: 'boerenkool',
    nl: {
      name: 'Boerenkoolstamppot met rookworst',
      description: 'De winterklassieker, uit één pan.',
      ingredients: ['600 g kruimige aardappelen', '300 g boerenkool', '250 g rookworst', '1 ui', '100 ml melk', '25 g boter', 'mosterd', 'zout', 'peper'],
      instructions: '1. Schil de aardappelen, snijd ze in stukken en snipper de ui.\n2. Doe ze in een grote pan, zet ze net onder water met wat zout en leg de boerenkool erbovenop. Kook alles in 20 minuten gaar met het deksel op de pan.\n3. Verwarm de rookworst zoals op de verpakking staat.\n4. Giet af en stamp met de melk, de boter en een lepel mosterd. Breng op smaak met peper en zout.\n5. Leg de rookworst in plakken erop.',
    },
    en: {
      name: 'Kale mash with smoked sausage',
      description: 'The Dutch winter classic, from one pan.',
      ingredients: ['600 g floury potatoes', '300 g kale', '250 g smoked sausage', '1 onion', '100 ml milk', '25 g butter', 'mustard', 'salt', 'pepper'],
      instructions: '1. Peel the potatoes, cut them into chunks and chop the onion.\n2. Put them in a large pan, just cover with water, add some salt and pile the kale on top. Cook for 20 minutes with the lid on, until tender.\n3. Heat the sausage as the packet says.\n4. Drain and mash with the milk, the butter and a spoonful of mustard. Season with salt and pepper.\n5. Slice the sausage and serve on top.',
    },
  },
  {
    id: 'seizoen-spruitjes-oven',
    product: 'spruitjes',
    nl: {
      name: 'Spruitjes uit de oven met spek en appel',
      description: 'Knapperig geroosterd, alles op één bakplaat.',
      ingredients: ['500 g spruitjes', '500 g krieltjes', '125 g spekreepjes', '1 appel', 'olijfolie', 'zout', 'peper'],
      instructions: '1. Verwarm de oven voor op 200 °C.\n2. Maak de spruitjes schoon en halveer ze, net als de krieltjes. Meng ze op een bakplaat met 2 eetlepels olijfolie, peper en een beetje zout.\n3. Rooster 20 minuten.\n4. Snijd de appel in partjes. Schep ze met het spek door de groente en rooster nog 15 minuten, tot het spek knapperig is en de krieltjes gaar zijn.',
    },
    en: {
      name: 'Roast sprouts with bacon and apple',
      description: 'Crisp and golden, all on one tray.',
      ingredients: ['500 g Brussels sprouts', '500 g baby potatoes', '125 g bacon lardons', '1 apple', 'olive oil', 'salt', 'pepper'],
      instructions: '1. Heat the oven to 200 °C.\n2. Trim and halve the sprouts and halve the potatoes. Toss them on a baking tray with 2 tablespoons of olive oil, pepper and a little salt.\n3. Roast for 20 minutes.\n4. Cut the apple into wedges. Stir them through the vegetables with the bacon and roast for another 15 minutes, until the bacon is crisp and the potatoes are tender.',
    },
  },
  {
    id: 'seizoen-knolselderijsoep',
    product: 'knolselderij',
    nl: {
      name: 'Knolselderijsoep met prei',
      description: 'Romige soep, binnen een half uur klaar.',
      ingredients: ['500 g knolselderij', '1 prei', '1 aardappel', '1 groentebouillonblokje', '100 ml kookroom', 'brood', 'olijfolie', 'peper'],
      instructions: '1. Schil de knolselderij en de aardappel en snijd ze in blokjes. Snijd de prei in ringen en was ze goed.\n2. Fruit de prei 3 minuten in een eetlepel olijfolie.\n3. Voeg de knolselderij, de aardappel, het bouillonblokje en 750 ml water toe. Kook 15 minuten, tot alles zacht is.\n4. Pureer de soep, roer de room erdoor en breng op smaak met peper.\n5. Eet er brood bij.',
    },
    en: {
      name: 'Celeriac and leek soup',
      description: 'A creamy soup, ready in half an hour.',
      ingredients: ['500 g celeriac', '1 leek', '1 potato', '1 vegetable stock cube', '100 ml single cream', 'bread', 'olive oil', 'pepper'],
      instructions: '1. Peel the celeriac and the potato and dice them. Slice the leek into rings and wash them well.\n2. Fry the leek for 3 minutes in a tablespoon of olive oil.\n3. Add the celeriac, the potato, the stock cube and 750 ml water. Cook for 15 minutes, until everything is soft.\n4. Blend the soup, stir in the cream and season with pepper.\n5. Serve with bread.',
    },
  },
  {
    id: 'seizoen-witlof-ham-kaas',
    product: 'witlof',
    nl: {
      name: 'Witlof met ham en kaas uit de oven',
      description: 'Zacht witlof onder een korst van kaas.',
      ingredients: ['4 witlof', '4 plakken ham', '100 g geraspte kaas', '500 g aardappelen', '300 ml melk', '25 g boter', '25 g bloem', 'zout', 'peper'],
      instructions: '1. Verwarm de oven voor op 200 °C. Kook het witlof 10 minuten in water met zout en laat het goed uitlekken.\n2. Smelt de boter, roer de bloem erdoor en laat 1 minuut garen. Voeg al roerend beetje bij beetje de melk toe tot je een gladde saus hebt.\n3. Roer de helft van de kaas door de saus en breng op smaak met peper en zout.\n4. Rol elke stronk in een plak ham en leg ze in een ovenschaal. Giet de saus erover en strooi de rest van de kaas erop.\n5. Bak 20 minuten goudbruin. Kook intussen de aardappelen gaar en eet ze erbij.',
    },
    en: {
      name: 'Baked chicory with ham and cheese',
      description: 'Soft chicory under a crust of cheese.',
      ingredients: ['4 heads of chicory', '4 slices of ham', '100 g grated cheese', '500 g potatoes', '300 ml milk', '25 g butter', '25 g flour', 'salt', 'pepper'],
      instructions: '1. Heat the oven to 200 °C. Boil the chicory for 10 minutes in salted water and drain it well.\n2. Melt the butter, stir in the flour and cook for 1 minute. Add the milk bit by bit, stirring until the sauce is smooth.\n3. Stir half the cheese into the sauce and season with salt and pepper.\n4. Wrap each head in a slice of ham and lay them in an oven dish. Pour over the sauce and scatter the rest of the cheese on top.\n5. Bake for 20 minutes until golden. Meanwhile, boil the potatoes and serve them on the side.',
    },
  },
  {
    id: 'seizoen-pompoencurry',
    product: 'pompoen',
    nl: {
      name: 'Pompoencurry met kikkererwten',
      description: 'Zacht en kruidig, zonder vlees.',
      ingredients: ['500 g pompoen', '400 g kikkererwten', '400 ml kokosmelk', '1 ui', '50 g rode currypasta', '150 g rijst', '1 limoen', 'zonnebloemolie'],
      instructions: '1. Snijd de pompoen in blokjes en de ui in ringen. Kook de rijst zoals op de verpakking staat.\n2. Fruit de ui 3 minuten in een eetlepel olie. Bak de currypasta 1 minuut mee.\n3. Voeg de pompoen en de kokosmelk toe en laat 15 minuten zachtjes koken.\n4. Laat de kikkererwten uitlekken en verwarm ze de laatste 5 minuten mee.\n5. Knijp de limoen erover en eet met de rijst.',
    },
    en: {
      name: 'Pumpkin and chickpea curry',
      description: 'Mild, warming and meat-free.',
      ingredients: ['500 g pumpkin', '400 g chickpeas', '400 ml coconut milk', '1 onion', '50 g red curry paste', '150 g rice', '1 lime', 'sunflower oil'],
      instructions: '1. Dice the pumpkin and slice the onion. Cook the rice as the packet says.\n2. Fry the onion for 3 minutes in a tablespoon of oil. Add the curry paste and fry for 1 more minute.\n3. Add the pumpkin and the coconut milk and simmer for 15 minutes.\n4. Drain the chickpeas and warm them through for the last 5 minutes.\n5. Squeeze over the lime and serve with the rice.',
    },
  },
  {
    id: 'seizoen-pastinaak-feta',
    product: 'pastinaak',
    nl: {
      name: 'Geroosterde pastinaak en wortel met feta',
      description: 'Zoete wortels, zoute feta en couscous.',
      ingredients: ['400 g pastinaak', '300 g wortels', '150 g couscous', '100 g feta', 'honing', 'olijfolie', 'zout', 'peper'],
      instructions: '1. Verwarm de oven voor op 200 °C.\n2. Schil de pastinaak en de wortels en snijd ze in repen. Meng ze op een bakplaat met 2 eetlepels olijfolie, peper en zout.\n3. Rooster 25 minuten. Druppel er een eetlepel honing over en rooster nog 5 minuten.\n4. Maak de couscous klaar zoals op de verpakking staat.\n5. Verdeel de groente over de couscous en verkruimel de feta erboven.',
    },
    en: {
      name: 'Roast parsnips and carrots with feta',
      description: 'Sweet roots, salty feta and couscous.',
      ingredients: ['400 g parsnips', '300 g carrots', '150 g couscous', '100 g feta', 'honey', 'olive oil', 'salt', 'pepper'],
      instructions: '1. Heat the oven to 200 °C.\n2. Peel the parsnips and carrots and cut them into batons. Toss them on a baking tray with 2 tablespoons of olive oil, pepper and salt.\n3. Roast for 25 minutes. Drizzle over a tablespoon of honey and roast for another 5 minutes.\n4. Prepare the couscous as the packet says.\n5. Spoon the vegetables over the couscous and crumble the feta on top.',
    },
  },
  {
    id: 'seizoen-pasta-boerenkool',
    product: 'boerenkool',
    nl: {
      name: 'Pasta met boerenkool en walnoot',
      description: 'Boerenkool, maar dan Italiaans.',
      ingredients: ['200 g pasta', '200 g boerenkool', '50 g walnoten', '50 g Parmezaanse kaas', '1 citroen', 'knoflook', 'olijfolie', 'zout', 'peper'],
      instructions: '1. Kook de pasta zoals op de verpakking staat en doe de boerenkool de laatste 5 minuten erbij. Bewaar een kopje kookvocht.\n2. Rooster de walnoten kort in een droge koekenpan en hak ze grof.\n3. Bak 2 fijngesneden teentjes knoflook 1 minuut zachtjes in 3 eetlepels olijfolie.\n4. Schep de pasta, de boerenkool en een scheut kookvocht erdoor. Voeg het sap van een halve citroen en de kaas toe.\n5. Strooi de walnoten erover en breng op smaak met peper en zout.',
    },
    en: {
      name: 'Pasta with kale and walnuts',
      description: 'Kale, the Italian way.',
      ingredients: ['200 g pasta', '200 g kale', '50 g walnuts', '50 g parmesan', '1 lemon', 'garlic', 'olive oil', 'salt', 'pepper'],
      instructions: '1. Cook the pasta as the packet says and add the kale for the last 5 minutes. Keep a cup of the cooking water.\n2. Toast the walnuts briefly in a dry frying pan and chop them roughly.\n3. Gently fry 2 finely chopped garlic cloves for 1 minute in 3 tablespoons of olive oil.\n4. Toss in the pasta, the kale and a splash of the cooking water. Add the juice of half the lemon and the cheese.\n5. Scatter over the walnuts and season with salt and pepper.',
    },
  },
  {
    id: 'seizoen-spruitjes-noedels',
    product: 'spruitjes',
    nl: {
      name: 'Noedels met gewokte spruitjes en ei',
      description: 'In twintig minuten op tafel.',
      ingredients: ['400 g spruitjes', '150 g noedels', '2 eieren', '1 wortel', 'verse gember', 'knoflook', 'sojasaus', 'zonnebloemolie'],
      instructions: '1. Maak de spruitjes schoon en snijd ze in dunne plakjes. Snijd de wortel in reepjes. Hak 2 teentjes knoflook en een stukje gember van 2 cm fijn.\n2. Kook de noedels zoals op de verpakking staat en bak intussen de eieren.\n3. Verhit 2 eetlepels olie in een wok en roerbak de spruitjes en de wortel 6 minuten op hoog vuur. Bak de knoflook en de gember de laatste minuut mee.\n4. Schep de noedels en 3 eetlepels sojasaus erdoor en leg op elk bord een ei.',
    },
    en: {
      name: 'Noodles with stir-fried sprouts and egg',
      description: 'On the table in twenty minutes.',
      ingredients: ['400 g Brussels sprouts', '150 g noodles', '2 eggs', '1 carrot', 'fresh ginger', 'garlic', 'soy sauce', 'sunflower oil'],
      instructions: '1. Trim the sprouts and slice them thinly. Cut the carrot into matchsticks. Finely chop 2 garlic cloves and a 2 cm piece of ginger.\n2. Cook the noodles as the packet says and fry the eggs in the meantime.\n3. Heat 2 tablespoons of oil in a wok and stir-fry the sprouts and carrot for 6 minutes over a high heat. Add the garlic and ginger for the last minute.\n4. Toss in the noodles and 3 tablespoons of soy sauce and top each plate with an egg.',
    },
  },
  {
    id: 'seizoen-knolselderijpuree',
    product: 'knolselderij',
    nl: {
      name: 'Knolselderijpuree met champignons',
      description: 'Zachte puree met gebakken paddenstoelen.',
      ingredients: ['500 g knolselderij', '300 g aardappelen', '400 g champignons', '1 ui', '100 ml kookroom', '25 g boter', 'tijm', 'olijfolie', 'zout', 'peper'],
      instructions: '1. Schil de knolselderij en de aardappelen, snijd ze in blokjes en kook ze in 15 minuten gaar in water met zout.\n2. Snijd de champignons in plakjes en de ui in ringen. Bak ze 10 minuten in 2 eetlepels olijfolie op hoog vuur, met wat tijm.\n3. Roer de helft van de room door de champignons en breng op smaak met peper en zout.\n4. Giet de groente af en stamp met de boter en de rest van de room tot een gladde puree.\n5. Schep de champignons over de puree.',
    },
    en: {
      name: 'Celeriac mash with mushrooms',
      description: 'Soft mash with pan-fried mushrooms.',
      ingredients: ['500 g celeriac', '300 g potatoes', '400 g mushrooms', '1 onion', '100 ml single cream', '25 g butter', 'thyme', 'olive oil', 'salt', 'pepper'],
      instructions: '1. Peel and dice the celeriac and the potatoes and boil them for 15 minutes in salted water, until tender.\n2. Slice the mushrooms and the onion. Fry them for 10 minutes in 2 tablespoons of olive oil over a high heat, with some thyme.\n3. Stir half the cream into the mushrooms and season with salt and pepper.\n4. Drain the vegetables and mash them with the butter and the rest of the cream until smooth.\n5. Spoon the mushrooms over the mash.',
    },
  },
  {
    id: 'seizoen-witlofsalade',
    product: 'witlof',
    nl: {
      name: 'Witlofsalade met appel en blauwe kaas',
      description: 'Fris, knapperig en zonder fornuis.',
      ingredients: ['3 witlof', '1 appel', '100 g blauwe kaas', '50 g walnoten', '75 g yoghurt', '1 citroen', 'mosterd', 'brood', 'peper'],
      instructions: '1. Klop de yoghurt los met een theelepel mosterd, een eetlepel citroensap en peper.\n2. Halveer het witlof, haal de harde kern eruit en snijd de bladeren in repen. Snijd de appel in dunne plakjes.\n3. Meng het witlof en de appel met de dressing.\n4. Verkruimel de kaas erover, strooi de walnoten erop en eet er brood bij.',
    },
    en: {
      name: 'Chicory salad with apple and blue cheese',
      description: 'Fresh, crunchy and no cooking.',
      ingredients: ['3 heads of chicory', '1 apple', '100 g blue cheese', '50 g walnuts', '75 g yoghurt', '1 lemon', 'mustard', 'bread', 'pepper'],
      instructions: '1. Whisk the yoghurt with a teaspoon of mustard, a tablespoon of lemon juice and pepper.\n2. Halve the chicory, cut out the hard core and slice the leaves. Slice the apple thinly.\n3. Toss the chicory and the apple in the dressing.\n4. Crumble over the cheese, scatter the walnuts on top and serve with bread.',
    },
  },
  {
    id: 'seizoen-pompoenrisotto',
    product: 'pompoen',
    nl: {
      name: 'Pompoenrisotto',
      description: 'Even roeren, dan heb je ook wat.',
      ingredients: ['400 g pompoen', '150 g risottorijst', '1 ui', '1 groentebouillonblokje', '40 g Parmezaanse kaas', '25 g boter', 'olijfolie', 'peper'],
      instructions: '1. Snijd de pompoen in kleine blokjes en snipper de ui. Los het bouillonblokje op in 750 ml heet water.\n2. Fruit de ui en de pompoen 5 minuten in 2 eetlepels olijfolie. Bak de rijst 1 minuut mee.\n3. Schep er een soeplepel bouillon bij en roer tot die is opgenomen. Herhaal dit ongeveer 20 minuten, tot de rijst gaar is.\n4. Roer de boter en de kaas erdoor, laat 2 minuten staan en maal er peper over.',
    },
    en: {
      name: 'Pumpkin risotto',
      description: 'A bit of stirring, well worth it.',
      ingredients: ['400 g pumpkin', '150 g risotto rice', '1 onion', '1 vegetable stock cube', '40 g parmesan', '25 g butter', 'olive oil', 'pepper'],
      instructions: '1. Cut the pumpkin into small cubes and chop the onion. Dissolve the stock cube in 750 ml hot water.\n2. Fry the onion and the pumpkin for 5 minutes in 2 tablespoons of olive oil. Add the rice and fry for 1 more minute.\n3. Add a ladle of stock and stir until it is absorbed. Repeat for about 20 minutes, until the rice is cooked.\n4. Stir in the butter and the cheese, leave to rest for 2 minutes and grind over some pepper.',
    },
  },
  {
    id: 'seizoen-pastinaaksoep',
    product: 'pastinaak',
    nl: {
      name: 'Pastinaaksoep met kerrie',
      description: 'Zoet, kruidig en snel klaar.',
      ingredients: ['500 g pastinaak', '1 aardappel', '1 ui', '1 groentebouillonblokje', '75 g yoghurt', 'kerriepoeder', 'brood', 'olijfolie', 'peper'],
      instructions: '1. Schil de pastinaak en de aardappel en snijd ze in blokjes. Snipper de ui.\n2. Fruit de ui 3 minuten in een eetlepel olijfolie. Bak 2 theelepels kerriepoeder 1 minuut mee.\n3. Voeg de pastinaak, de aardappel, het bouillonblokje en 750 ml water toe. Kook 15 minuten, tot alles zacht is.\n4. Pureer de soep en breng op smaak met peper.\n5. Schep er een lepel yoghurt op en eet er brood bij.',
    },
    en: {
      name: 'Curried parsnip soup',
      description: 'Sweet, spiced and quick to make.',
      ingredients: ['500 g parsnips', '1 potato', '1 onion', '1 vegetable stock cube', '75 g yoghurt', 'curry powder', 'bread', 'olive oil', 'pepper'],
      instructions: '1. Peel and dice the parsnips and the potato. Chop the onion.\n2. Fry the onion for 3 minutes in a tablespoon of olive oil. Add 2 teaspoons of curry powder and fry for 1 more minute.\n3. Add the parsnips, the potato, the stock cube and 750 ml water. Cook for 15 minutes, until everything is soft.\n4. Blend the soup and season with pepper.\n5. Top with a spoonful of yoghurt and serve with bread.',
    },
  },
];

const PER_DAG = 3;

/** Drie recepten met groente die nu in het seizoen is, elke dag de volgende drie. Leeg buiten het seizoen. */
export const seizoensreceptenVoor = (datum = new Date(), maand = seizoensMaand(datum), inTaal = taal()): Recipe[] => {
  const kan = SEIZOENSRECEPTEN.filter((recept) => isInSeizoen(recept.product, maand));
  if (kan.length < PER_DAG) return [];
  const dag = Math.floor(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / 86_400_000);
  return Array.from({ length: PER_DAG }, (_, i) => kan[(dag * PER_DAG + i) % kan.length])
    .map((recept) => ({ id: recept.id, servings: 2, ...recept[inTaal] }));
};
