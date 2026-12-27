export interface GroceryItem {
  id: string;
  name: string;
  checked: boolean;
  category?: string;
  fromRecipe?: string;
  price?: number | null;
  ahProduct?: AhProduct | null;
  /** Wat deze boodschap zonder bonus zou kosten; leeg als er geen bonus op zit. */
  priceBefore?: number | null;
  /** When AH was last searched for this item, also when nothing matched. */
  priceCheckedAt?: string | null;
  /** Welke precies, in je eigen woorden: "Optimel, de blauwe". */
  note?: string | null;
  /** Eigen foto van het product, als klein JPEG-plaatje (data-URL). */
  photo?: string | null;
  /** Waar je het haalt ("Kruidvat"); leeg = maakt niet uit, overal. */
  store?: string | null;
  /** Bepaalt de plek in de lijst, ook als de boodschap wordt teruggezet. */
  createdAt?: string;
}

export interface AhProduct {
  /** Het productnummer bij de winkel (bij Jumbo zonder de verpakkingscode). */
  id: number;
  /** Bij welke winkel dit product hoort; leeg is AH (alles van voor Jumbo en Dirk). */
  store?: 'AH' | 'Jumbo' | 'Dirk' | null;
  /** De productpagina; leeg bij AH, die bouwen we uit het nummer. */
  url?: string | null;
  title: string;
  unitSize: string | null;
  quantity: number;
  imageUrl: string | null;
  isBonus: boolean;
  /** De meerkoopactie ("1 + 1 gratis"); leeg als de winkel zelf een actieprijs gaf. */
  bonusMechanism?: string | null;
  /** AH's own department, e.g. "Zuivel, eieren". */
  category: string | null;
}

export interface UsualItem {
  id: string;
  name: string;
}

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface Recipe {
  id: string;
  /** Van wie het recept is; in een Cart Club kan dat een ander lid zijn. */
  userId?: string;
  name: string;
  description: string;
  ingredients: string[];
  instructions?: string;
  imageUrl?: string;
  sourceUrl?: string;
  macros?: Macros;
  servings?: number;
  /** Labels like "Vega" or "Snel"; a recipe can sit in more than one. */
  categories?: string[];
  /** Met een hartje gemarkeerd; die staan vooraan in het overzicht. */
  favorite?: boolean;
}

export interface RecipeCategory {
  id: string;
  name: string;
  color: string;
}

export interface PantryItem {
  id: string;
  name: string;
  /** How many you have; 0 means you are out. */
  quantity: number;
  /** Set by hand when what is left will not get you through the week. */
  low: boolean;
  source: string;
  updatedAt?: string;
}
