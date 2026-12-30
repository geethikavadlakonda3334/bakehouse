export type ProductCategory = 'Cakes' | 'Pastries' | 'Macarons' | 'Cupcakes';

export type CakeModelKind =
  | 'blueberry-cheesecake'
  | 'chocolate-truffle'
  | 'red-velvet'
  | 'fresh-fruit'
  | 'butterscotch'
  | 'wedding-cake'
  | 'butter-croissant'
  | 'almond-croissant'
  | 'macaron-box'
  | 'berry-macaron-box'
  | 'choco-cupcake'
  | 'cream-puff';

export interface Product {
  id: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  basePrice: number;
  baseWeightLabel: string;
  hasWeightOptions: boolean;
  fixedWeightLabel?: string;
  isNew?: boolean;
  isEgglessDefault?: boolean;
  modelKind: CakeModelKind;
  description: string;
  ingredients: string[];
  calories: string;
  accentColor: string;
  imageUrl?: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'blueberry-cheesecake',
    name: 'Blueberry Cheesecake (500 g)',
    shortName: 'Blueberry Cheesecake',
    category: 'Cakes',
    basePrice: 899,
    baseWeightLabel: '500 g',
    hasWeightOptions: true,
    isNew: true,
    isEgglessDefault: true,
    modelKind: 'blueberry-cheesecake',
    description:
      'Velvety Madagascar vanilla cream cheese on a toasted butter-biscuit crust, crowned with wild blueberries and glossy compote.',
    ingredients: ['Cream Cheese', 'Wild Blueberries', 'Digestive Biscuit', 'Fresh Mint'],
    calories: '320 kcal / slice',
    accentColor: '#5A1226',
  },
  {
    id: 'belgian-chocolate-truffle',
    name: 'Belgian Chocolate Truffle Cake (500 g)',
    shortName: 'Belgian Chocolate Truffle',
    category: 'Cakes',
    basePrice: 749,
    baseWeightLabel: '500 g',
    hasWeightOptions: true,
    isNew: true,
    isEgglessDefault: true,
    modelKind: 'chocolate-truffle',
    description:
      'Layers of moist dark cocoa sponge drenched in 70% single-origin Belgian couverture ganache and hand-curled chocolate ribbons.',
    ingredients: ['70% Belgian Cocoa', 'Dairy Cream', 'Cocoa Sponge', 'Hazelnut Crunch'],
    calories: '375 kcal / slice',
    accentColor: '#3D2218',
  },
  {
    id: 'red-velvet-cake',
    name: 'Red Velvet Cake (500 g)',
    shortName: 'Red Velvet Cake',
    category: 'Cakes',
    basePrice: 699,
    baseWeightLabel: '500 g',
    hasWeightOptions: true,
    isNew: false,
    isEgglessDefault: true,
    modelKind: 'red-velvet',
    description:
      'Tender crimson buttermilk crumb layered with whipped mascarpone cream cheese frosting and ruby berry pearls.',
    ingredients: ['Dutch Cocoa', 'Mascarpone', 'Buttermilk', 'Vanilla Bean'],
    calories: '340 kcal / slice',
    accentColor: '#8B1E2F',
  },
  {
    id: 'fresh-fruit-cake',
    name: 'Fresh Fruit Cake (500 g)',
    shortName: 'Fresh Fruit Cake',
    category: 'Cakes',
    basePrice: 649,
    baseWeightLabel: '500 g',
    hasWeightOptions: true,
    isNew: false,
    isEgglessDefault: true,
    modelKind: 'fresh-fruit',
    description:
      'Feather-light vanilla chiffon layered with Chantilly cream and seasonal glazed strawberries, kiwi, mango, and blueberries.',
    ingredients: ['Vanilla Chiffon', 'Chantilly Cream', 'Seasonal Fruits', 'Honey Glaze'],
    calories: '265 kcal / slice',
    accentColor: '#C96F5B',
  },
  {
    id: 'butterscotch-cake',
    name: 'Butterscotch Cake (500 g)',
    shortName: 'Butterscotch Cake',
    category: 'Cakes',
    basePrice: 549,
    baseWeightLabel: '500 g',
    hasWeightOptions: true,
    isNew: false,
    isEgglessDefault: true,
    modelKind: 'butterscotch',
    description:
      'Caramelised brown-butter sponge finished with silky salted butterscotch drizzle and crisp almond-cashew praline.',
    ingredients: ['Brown Butter', 'Caramel Praline', 'Whipped Cream', 'Sea Salt'],
    calories: '330 kcal / slice',
    accentColor: '#B8743B',
  },
  {
    id: 'three-tier-wedding-cake',
    name: 'Three-Tier Wedding Cake (3 kg)',
    shortName: 'Three-Tier Wedding Cake',
    category: 'Cakes',
    basePrice: 5999,
    baseWeightLabel: '3 kg',
    hasWeightOptions: false,
    fixedWeightLabel: '3 kg',
    isNew: true,
    isEgglessDefault: true,
    modelKind: 'wedding-cake',
    description:
      'Bespoke three-tier couture celebration cake with piped Swiss meringue buttercream, scalloped lace work, and sugar-crafted blush roses.',
    ingredients: ['Swiss Meringue', 'Madagascar Vanilla', 'Almond Sponge', 'Sugar Florals'],
    calories: 'Serves 30–35 guests',
    accentColor: '#D9A097',
  },
  {
    id: 'almond-croissant',
    name: 'Almond Croissant',
    shortName: 'Almond Croissant',
    category: 'Pastries',
    basePrice: 199,
    baseWeightLabel: '1 pc (115 g)',
    hasWeightOptions: false,
    isNew: false,
    modelKind: 'almond-croissant',
    description:
      'Twice-baked butter croissant filled with roasted almond frangipane, topped with toasted flaked almonds and snow sugar.',
    ingredients: ['Almond Frangipane', 'Flaked Almonds', 'Cultured Butter', 'Icing Sugar'],
    calories: '350 kcal',
    accentColor: '#B58450',
  },
  {
    id: 'macaron-box',
    name: 'Macaron Box (6 pcs)',
    shortName: 'Macaron Box (6 pcs)',
    category: 'Macarons',
    basePrice: 549,
    baseWeightLabel: '6 pcs',
    hasWeightOptions: false,
    isNew: true,
    modelKind: 'macaron-box',
    description:
      'Six crisp-shelled, chewy Parisian macarons in Pistachio, Salted Caramel, Rosewater, Lemon Curd, Dark Cocoa, and Vanilla Bean.',
    ingredients: ['Californian Almond Meal', 'Belgian Ganache', 'Pistachio', 'Vanilla Bean'],
    calories: '85 kcal / piece',
    accentColor: '#D9A097',
  },
  {
    id: 'berry-macaron-box',
    name: 'Berry Macaron Box (6 pcs)',
    shortName: 'Berry Macaron Box (6 pcs)',
    category: 'Macarons',
    basePrice: 599,
    baseWeightLabel: '6 pcs',
    hasWeightOptions: false,
    isNew: false,
    modelKind: 'berry-macaron-box',
    description:
      'Fruity assortment filled with wild blueberry compote, raspberry white-chocolate ganache, and strawberry cheesecake cream.',
    ingredients: ['Almond Flour', 'Wild Blueberry', 'Raspberry Puree', 'White Chocolate'],
    calories: '88 kcal / piece',
    accentColor: '#5A1226',
  },
  {
    id: 'choco-crunch-cupcake',
    name: 'Choco Crunch Cupcake',
    shortName: 'Choco Crunch Cupcake',
    category: 'Cupcakes',
    basePrice: 129,
    baseWeightLabel: '1 pc',
    hasWeightOptions: false,
    isNew: false,
    isEgglessDefault: true,
    modelKind: 'choco-cupcake',
    description:
      'Rich dark chocolate cupcake crowned with swirled espresso-vanilla buttercream, chocolate shards, and crispy hazelnut pearls.',
    ingredients: ['Dark Cocoa', 'Espresso Cream', 'Crisp Pearls', 'Chocolate Shard'],
    calories: '245 kcal',
    accentColor: '#5C3A28',
  },
  {
    id: 'vanilla-cream-puff',
    name: 'Vanilla Cream Puff',
    shortName: 'Vanilla Cream Puff',
    category: 'Pastries',
    basePrice: 99,
    baseWeightLabel: '1 pc',
    hasWeightOptions: false,
    isNew: true,
    modelKind: 'cream-puff',
    description:
      'Crisp golden choux craquelin shell piped generously with whipped Tahitian vanilla bean diplomat cream.',
    ingredients: ['Choux Pastry', 'Vanilla Diplomat Cream', 'Craquelin Crust', 'Powdered Sugar'],
    calories: '195 kcal',
    accentColor: '#D6B88D',
  },
];

export type WeightOption = '500 g' | '1 kg' | '2 kg';

export function calculatePrice(product: Product, weight: WeightOption = '500 g'): number {
  if (!product.hasWeightOptions) {
    return product.basePrice;
  }
  if (weight === '1 kg') {
    return Math.round(product.basePrice * 1.9);
  }
  if (weight === '2 kg') {
    return Math.round(product.basePrice * 3.6);
  }
  return product.basePrice;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount));
}

export function filterProductsByQuery(products: Product[], rawQuery: string): Product[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return products;

  // Match strictly on product names first so searching e.g. "cream" or "chocolate"
  // returns only matching items rather than unrelated descriptions.
  const nameMatches = products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.shortName.toLowerCase().includes(q)
  );
  if (nameMatches.length > 0) {
    return nameMatches;
  }

  // Fallback to category name when user searches e.g. "Pastries" or "Macarons"
  return products.filter((p) => p.category.toLowerCase().includes(q));
}

export interface HeroSlide {
  id: string;
  productId: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  sauceColor: string;
  modelKind: 'blueberry-cheesecake' | 'chocolate-truffle' | 'red-velvet';
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-cheesecake',
    productId: 'blueberry-cheesecake',
    eyebrow: 'THE ART OF',
    titleLine1: 'PERFECT',
    titleLine2: 'CHEESECAKE',
    subtitle: 'Rich, creamy and bursting with blueberries',
    sauceColor: '#5A1226',
    modelKind: 'blueberry-cheesecake',
  },
  {
    id: 'slide-truffle',
    productId: 'belgian-chocolate-truffle',
    eyebrow: 'THE CRAFT OF',
    titleLine1: 'BELGIAN',
    titleLine2: 'TRUFFLE CAKE',
    subtitle: 'Silky 70% dark couverture poured warm over cocoa sponge',
    sauceColor: '#31170E',
    modelKind: 'chocolate-truffle',
  },
  {
    id: 'slide-velvet',
    productId: 'red-velvet-cake',
    eyebrow: 'THE SIGNATURE',
    titleLine1: 'VELVET',
    titleLine2: 'PATISSERIE',
    subtitle: 'Whipped mascarpone cream glazed with ruby berry reduction',
    sauceColor: '#7D172B',
    modelKind: 'red-velvet',
  },
];
