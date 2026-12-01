export interface Product {
  id: number;
  slug: string;
  name: string;
  formulaNumber: string;
  subtitle: string;
  description: string;
  howToUse: string;
  fullIngredients: string;
  keyActives: Array<{ name: string; benefit: string; percentage?: string }>;
  volume: string;
  basePrice: number;
  comparePrice: number;
  sku: string;
  stockQuantity: number;
  weightGrams: number;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  categorySlug: 'serum' | 'creme' | 'mask';
  categoryName: string;
  concern: string;
  imageUrl: string;
  gallery: string[];
}

export interface ComboRitual {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  imageUrl: string;
  bundlePrice: number;
  originalTotalPrice: number;
  savingsAmount: number;
  filterCategory: string;
  includedItems: Array<{ name: string; volume: string; role: string }>;
}

export interface CollectionCardProduct {
  id: string;
  name: string;
  shortName: string;
  formula: string;
  subtitle: string;
  category: 'serum' | 'creme' | 'mask';
  concern: string;
  ingredient: string;
  ingredients: string[];
  activePills: string[];
  origPrice: number;
  salePrice: number;
  badge: string;
  img: string;
  rating: number;
  reviews: number;
  desc: string;
  volume: string;
}

export const CATEGORIES = [
  { id: 1, slug: 'all', name: 'All skincare' },
  { id: 2, slug: 'serum', name: 'Serums' },
  { id: 3, slug: 'creme', name: 'Creams & correctors' },
  { id: 4, slug: 'mask', name: 'Masks' },
];

export const COLLECTION_PRODUCTS: CollectionCardProduct[] = [
  {
    id: 'gold-elixir',
    name: '15-in-1 24K Gold Elixir Serum',
    shortName: '15-in-1 24K Gold Elixir Serum',
    formula: 'Formula N° 01 · Serum',
    subtitle: 'Radiance in a single serum step.',
    category: 'serum',
    concern: 'radiance',
    ingredient: 'gold',
    ingredients: ['gold'],
    activePills: ['24K Gold Flakes', 'Peptides', 'Hyaluronic Acid'],
    origPrice: 4250,
    salePrice: 1699,
    badge: 'House signature',
    img: '/assets/prod-gold-elixir.png',
    rating: 0,
    reviews: 0,
    volume: '50 ml',
    desc: 'Fine flakes of 24K gold drift through a silky serum with peptides and hyaluronic acid. A few drops bring hydration and a luminous-looking finish to the daily ritual.',
  },
  {
    id: 'spot-corrector',
    name: '377 Tone & Dark Spot Corrector',
    shortName: '377 Tone & Dark Spot Corrector',
    formula: 'Formula N° 02 · Dark spot corrector',
    subtitle: 'For the mark that lingers.',
    category: 'creme',
    concern: 'dark-spots',
    ingredient: 'symwhite',
    ingredients: ['symwhite', 'niacinamide'],
    activePills: ['377', 'Tranexamic Acid', 'Niacinamide'],
    origPrice: 3650,
    salePrice: 1445,
    badge: 'Targeted care',
    img: '/assets/prod-spot-corrector.png',
    rating: 0,
    reviews: 0,
    volume: '30 ml',
    desc: 'A focused formula for the appearance of dark spots and visible post-blemish marks. Choose it when one particular area draws your eye.',
  },
  {
    id: 'collagen-mask',
    name: 'PDRN Pink-Vita Collagen Deep Mask',
    shortName: 'PDRN Pink-Vita Collagen Deep Mask',
    formula: 'Formula N° 03 · Hydration mask',
    subtitle: 'An evening devoted to hydration.',
    category: 'mask',
    concern: 'hydration',
    ingredient: 'pdrn',
    ingredients: ['pdrn'],
    activePills: ['PDRN', 'Collagen', 'Hyaluronic Acid'],
    origPrice: 3650,
    salePrice: 1445,
    badge: 'Mask ritual',
    img: '/assets/prod-collagen-mask.png',
    rating: 0,
    reviews: 0,
    volume: '4-Pack',
    desc: 'A PDRN and collagen mask for evenings when skin feels short of moisture. A considered addition to the daily routine for a fresh, supple-looking complexion.',
  },
  {
    id: 'jelly-cream',
    name: 'PDRN Collagen Jelly Cream',
    shortName: 'PDRN Collagen Jelly Cream',
    formula: 'Formula N° 04 · Daily moisturiser',
    subtitle: 'Daily moisture with a cool touch.',
    category: 'creme',
    concern: 'hydration',
    ingredient: 'pdrn',
    ingredients: ['pdrn'],
    activePills: ['PDRN', 'Panthenol', 'Hyaluronic Acid'],
    origPrice: 3950,
    salePrice: 1575,
    badge: 'Jelly texture',
    img: '/assets/prod-jelly-cream.png',
    rating: 0,
    reviews: 0,
    volume: '50 ml',
    desc: 'A cool jelly moisturiser for skin that feels tight and a wearer who prefers a light finish. The texture glides over the face, leaving skin soft and dewy.',
  },
  {
    id: 'retinol-collagen',
    name: 'Retinol Collagen Advanced Repair Day & Night Cream',
    shortName: 'Retinol Collagen Advanced Repair Day & Night Cream',
    formula: 'Formula N° 05 · Retinol cream',
    subtitle: 'For fine lines and uneven-looking texture.',
    category: 'creme',
    concern: 'aging',
    ingredient: 'retinol',
    ingredients: ['retinol'],
    activePills: ['Encapsulated Retinol', 'Hydrolysed Collagen', 'Hyaluronic Acid'],
    origPrice: 3650,
    salePrice: 1445,
    badge: 'Texture care',
    img: '/assets/prod-retinol-collagen.png',
    rating: 0,
    reviews: 0,
    volume: '50 ml',
    desc: 'A silky cream pairing encapsulated retinol with hydrolysed collagen. With continued use, it helps refine the appearance of fine lines and uneven skin texture.',
  },
  {
    id: 'vitc-cream',
    name: 'Vitamin C + Niacinamide Radiance Cream',
    shortName: 'Vitamin C + Niacinamide Radiance Cream',
    formula: 'Formula N° 06 · Radiance cream',
    subtitle: 'Freshness across the complexion.',
    category: 'creme',
    concern: 'radiance',
    ingredient: 'vitc',
    ingredients: ['vitc', 'niacinamide'],
    activePills: ['Vitamin C', 'Niacinamide', 'Arbutin'],
    origPrice: 3200,
    salePrice: 1275,
    badge: 'Daily radiance',
    img: '/assets/prod-vitc-cream.png',
    rating: 0,
    reviews: 0,
    volume: '50 ml',
    desc: 'A lightweight cream for a complexion that looks dull all over. Vitamin C and niacinamide bring radiance care into one familiar morning gesture.',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    slug: 'gold-elixir',
    name: '15-in-1 24K Gold Elixir Serum',
    formulaNumber: 'Formula N° 01 · Serum',
    subtitle: 'Radiance in a single serum step.',
    description: 'Fine flakes of 24K gold drift through a silky serum with peptides and hyaluronic acid. A few drops bring hydration and a luminous-looking finish to the daily ritual.',
    howToUse: 'Warm 3 to 4 drops between the palms and press upward into clean, damp skin of the face, neck, and décolletage every morning and evening before your crème.',
    fullIngredients: 'Aqua (Water), 24K Colloidal Gold, Niacinamide (Vitamin B3), Sodium Hyaluronate (Multi-Weight), Glycerin, Centella Asiatica Extract, Camellia Sinensis Leaf Extract, Panthenol, Phenoxyethanol, Ethylhexylglycerin.',
    keyActives: [
      { name: '24K Colloidal Gold', benefit: 'Mitochondrial ATP energizer & optical prism diffusion' },
      { name: 'Niacinamide (5%)', benefit: 'Strengthens epidermal barrier & minimizes pore elasticity' },
      { name: 'Multi-Weight Hyaluronic Acid', benefit: 'Dual-depth dermal hydration' }
    ],
    volume: '50 ml / 1.7 fl. oz.',
    basePrice: 1699,
    comparePrice: 4250,
    sku: 'OR-ELX-01',
    stockQuantity: 45,
    weightGrams: 180,
    status: 'ACTIVE',
    categorySlug: 'serum',
    categoryName: 'Cellular Serums',
    concern: 'Dullness & Lack of Glow',
    imageUrl: '/assets/prod-gold-elixir.png',
    gallery: ['/assets/prod-gold-elixir.png', '/assets/story-science-pipette.jpg']
  },
  {
    id: 2,
    slug: 'spot-corrector',
    name: '377 Tone & Dark Spot Corrector',
    formulaNumber: 'Formula N° 02 · Dark spot corrector',
    subtitle: 'For the mark that lingers.',
    description: 'A focused formula for the appearance of dark spots and visible post-blemish marks. Choose it when one particular area draws your eye.',
    howToUse: 'Dispense 2 to 3 drops onto fingertips and tap directly into stubborn dark spots, acne marks, or spread uniformly across uneven areas. Follow with broad-spectrum SPF 50 during daytime.',
    fullIngredients: 'Aqua (Water), Phenylethyl Resorcinol (SymWhite 377), Alpha-Arbutin (2%), Niacinamide (3%), Tranexamic Acid, Butylene Glycol, Sodium Hyaluronate, Hydroxyethylcellulose, Caprylyl Glycol.',
    keyActives: [
      { name: 'SymWhite 377', benefit: '22x more potent than Kojic Acid in tyrosinase suppression' },
      { name: 'Alpha-Arbutin 2%', benefit: 'Halts pre-melanin dopaquinone formation' },
      { name: 'Tranexamic Acid', benefit: 'Fades post-inflammatory erythema' }
    ],
    volume: '30 ml / 1.0 fl. oz.',
    basePrice: 1445,
    comparePrice: 3650,
    sku: 'OR-SPT-02',
    stockQuantity: 38,
    weightGrams: 150,
    status: 'ACTIVE',
    categorySlug: 'creme',
    categoryName: 'Creams & correctors',
    concern: 'Dark Spots & Uneven Tone',
    imageUrl: '/assets/prod-spot-corrector.png',
    gallery: ['/assets/prod-spot-corrector.png']
  },
  {
    id: 3,
    slug: 'collagen-mask',
    name: 'PDRN Pink-Vita Collagen Deep Mask',
    formulaNumber: 'Formula N° 03 · Hydration mask',
    subtitle: 'An evening devoted to hydration.',
    description: 'A PDRN and collagen mask for evenings when skin feels short of moisture. A considered addition to the daily routine for a fresh, supple-looking complexion.',
    howToUse: 'Smooth mask contour over cleansed face. Relax for 20 to 30 minutes until hydrogel matrix transitions from opaque to translucent, confirming transdermal polymer delivery. Pat residual essence into skin.',
    fullIngredients: 'Aqua (Water), Salmon DNA (PDRN 1,000ppm), Hydrolyzed Marine Collagen (3%), Cyanocobalamin (Pink Vitamin B12), Betaine, Ceramide NP, Adenosine, Allantoin, Carbomer.',
    keyActives: [
      { name: 'Salmon PDRN', benefit: 'Stimulates Adenosine A2A pathway for accelerated DNA repair' },
      { name: 'Low-Molecular Marine Collagen', benefit: 'Restores skin cushion and bounce' },
      { name: 'Pink Vita B12', benefit: 'Calms stressed skin and imparts healthy rosy undertone' }
    ],
    volume: '30 g / 1.06 oz.',
    basePrice: 1445,
    comparePrice: 3650,
    sku: 'OR-MSK-03',
    stockQuantity: 72,
    weightGrams: 60,
    status: 'ACTIVE',
    categorySlug: 'mask',
    categoryName: 'Bio-Cellulose Masks',
    concern: 'Fine Lines & Elasticity',
    imageUrl: '/assets/prod-collagen-mask.png',
    gallery: ['/assets/prod-collagen-mask.png']
  },
  {
    id: 4,
    slug: 'jelly-cream',
    name: 'PDRN Collagen Jelly Cream',
    formulaNumber: 'Formula N° 04 · Daily moisturiser',
    subtitle: 'Daily moisture with a cool touch.',
    description: 'A cool jelly moisturiser for skin that feels tight and a wearer who prefers a light finish. The texture glides over the face, leaving skin soft and dewy.',
    howToUse: 'Smooth a nickel-sized amount over the face and neck morning and night. Can be chilled in the refrigerator for an intensified morning anti-puffiness lymphatic awakening.',
    fullIngredients: 'Aqua (Water), Hydrolyzed Collagen, Salmon DNA (PDRN), Squalane, Ceramide NP, Ceramide AP, Ceramide EOP, Phytosphingosine, Cholesterol, Carbomer, Glycerin.',
    keyActives: [
      { name: 'Bio-Identical Ceramide Trio', benefit: 'Locks intercellular lipids preventing moisture evaporation' },
      { name: 'Salmon PDRN', benefit: 'Dermal elasticity reinforcement' },
      { name: 'Squalane', benefit: 'Mimics natural skin sebum for non-greasy softness' }
    ],
    volume: '50 ml / 1.7 fl. oz.',
    basePrice: 1575,
    comparePrice: 3950,
    sku: 'OR-JEL-04',
    stockQuantity: 50,
    weightGrams: 220,
    status: 'ACTIVE',
    categorySlug: 'creme',
    categoryName: 'Treatment Crèmes',
    concern: 'Dehydration & Barrier Repair',
    imageUrl: '/assets/prod-jelly-cream.png',
    gallery: ['/assets/prod-jelly-cream.png']
  },
  {
    id: 5,
    slug: 'retinol-collagen',
    name: 'Retinol Collagen Advanced Repair Day & Night Cream',
    formulaNumber: 'Formula N° 05 · Retinol cream',
    subtitle: 'For fine lines and uneven-looking texture.',
    description: 'A silky cream pairing encapsulated retinol with hydrolysed collagen. With continued use, it helps refine the appearance of fine lines and uneven skin texture.',
    howToUse: 'Apply a pea-sized amount in the evening over moisturized skin. Introduce gradually: twice a week for the first fortnight, building toward every other evening as tolerance establishes.',
    fullIngredients: 'Aqua (Water), Encapsulated Retinol (0.5%), Bakuchiol (1%), Hydrolyzed Collagen, Palmitoyl Tripeptide-1, Palmitoyl Tetrapeptide-7, Shea Butter, Jojoba Oil, Tocopherol (Vitamin E).',
    keyActives: [
      { name: 'Liposomal Encapsulated Retinol', benefit: 'Slow-release epidermal renewal without retinoid irritation' },
      { name: 'Bakuchiol (1%)', benefit: 'Botanical retinoid amplifier' },
      { name: 'Matrixyl Peptides', benefit: 'Triggers Collagen Type I and Type III synthesis' }
    ],
    volume: '50 ml / 1.7 fl. oz.',
    basePrice: 1445,
    comparePrice: 3650,
    sku: 'OR-RET-05',
    stockQuantity: 32,
    weightGrams: 220,
    status: 'ACTIVE',
    categorySlug: 'creme',
    categoryName: 'Treatment Crèmes',
    concern: 'Fine Lines & Deep Wrinkles',
    imageUrl: '/assets/prod-retinol-collagen.png',
    gallery: ['/assets/prod-retinol-collagen.png']
  },
  {
    id: 6,
    slug: 'vitc-cream',
    name: 'Vitamin C + Niacinamide Radiance Cream',
    formulaNumber: 'Formula N° 06 · Radiance cream',
    subtitle: 'Freshness across the complexion.',
    description: 'A lightweight cream for a complexion that looks dull all over. Vitamin C and niacinamide bring radiance care into one familiar morning gesture.',
    howToUse: 'Smooth generously across the face in the morning. Follow with your preferred SPF sunscreen.',
    fullIngredients: 'Aqua (Water), 3-O-Ethyl Ascorbic Acid (Vitamin C 10%), Niacinamide (5%), Panthenol (2%), Ferulic Acid, Vitamin E, Sodium Hyaluronate, Cetearyl Alcohol, Caprylic/Capric Triglyceride.',
    keyActives: [
      { name: '3-O-Ethyl Ascorbic Acid (10%)', benefit: 'Highly stable non-oxidizing Vitamin C for all-day glow' },
      { name: 'Niacinamide (5%)', benefit: 'Soothes inflammation and refines skin texture' },
      { name: 'Ferulic Acid', benefit: 'Doubles antioxidant photoprotection' }
    ],
    volume: '50 ml / 1.7 fl. oz.',
    basePrice: 1275,
    comparePrice: 3200,
    sku: 'OR-VTC-06',
    stockQuantity: 60,
    weightGrams: 220,
    status: 'ACTIVE',
    categorySlug: 'creme',
    categoryName: 'Treatment Crèmes',
    concern: 'Dullness & Lack of Glow',
    imageUrl: '/assets/prod-vitc-cream.png',
    gallery: ['/assets/prod-vitc-cream.png']
  }
];

export const COMBOS: ComboRitual[] = [
  {
    id: 1,
    slug: 'advanced-repair-ritual',
    name: 'Advanced Repair Ritual',
    tagline: 'Fine lines & uneven texture care',
    description:
      'A ritual centred on Retinol Collagen and the appearance of fine lines and uneven texture. Explore each accompanying formula and introduce the retinol step according to its directions.',
    imageUrl: '/assets/combo-advanced-repair.png',
    bundlePrice: 4495,
    originalTotalPrice: 4589,
    savingsAmount: 94,
    filterCategory: 'Texture & Renewal',
    includedItems: [
      { name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', role: 'Serum step' },
      { name: 'Retinol Collagen Advanced Repair Day & Night Cream', volume: '50 ml', role: 'Retinol cream step' },
      { name: 'PDRN Pink-Vita Collagen Deep Mask', volume: '4 Masks', role: 'Hydration mask step' },
    ],
  },
  {
    id: 2,
    slug: 'complete-day-night-ritual',
    name: 'Complete Day & Night Ritual',
    tagline: 'Morning radiance & evening texture care',
    description:
      'Care for opposite ends of the day. Begin with morning radiance and make room for texture-focused care in the evening.',
    imageUrl: '/assets/combo-day-night.png',
    bundlePrice: 5495,
    originalTotalPrice: 5864,
    savingsAmount: 369,
    filterCategory: 'Complete Day & Night',
    includedItems: [
      { name: '377 Tone & Dark Spot Corrector', volume: '30 ml', role: 'Targeted tone step' },
      { name: 'Vitamin C + Niacinamide Radiance Cream', volume: '50 ml', role: 'Morning radiance step' },
      { name: 'Retinol Collagen Advanced Repair Day & Night Cream', volume: '50 ml', role: 'Evening texture step' },
      { name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', role: 'Silky serum step' },
    ],
  },
  {
    id: 3,
    slug: 'glass-skin-hydration-ritual',
    name: 'Glass-Skin Hydration Ritual',
    tagline: 'Three expressions of hydration',
    description:
      'The glide of the Elixir, the coolness of Jelly Cream, the stillness of a Pink-Vita mask. Three expressions of hydration, with the mask reserved for an occasional ritual.',
    imageUrl: '/assets/combo-glass-skin.png',
    bundlePrice: 4495,
    originalTotalPrice: 4719,
    savingsAmount: 224,
    filterCategory: 'Hydration Care',
    includedItems: [
      { name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', role: 'Serum glide' },
      { name: 'PDRN Collagen Jelly Cream', volume: '50 ml', role: 'Cool daily moisturiser' },
      { name: 'PDRN Pink-Vita Collagen Deep Mask', volume: '4 Masks', role: 'Occasional hydration mask' },
    ],
  },
  {
    id: 4,
    slug: 'tone-refinement-ritual',
    name: 'Tone Refinement Ritual',
    tagline: 'All-over radiance & focused dark-mark care',
    description:
      'A daily formula for all-over radiance and focused attention for individual marks. Discover the distinction between brightness across the face and evenness in one particular area.',
    imageUrl: '/assets/combo-tone-refinement.png',
    bundlePrice: 4195,
    originalTotalPrice: 4419,
    savingsAmount: 224,
    filterCategory: 'Radiance & Tone',
    includedItems: [
      { name: '377 Tone & Dark Spot Corrector', volume: '30 ml', role: 'Focused dark-mark care' },
      { name: 'Vitamin C + Niacinamide Radiance Cream', volume: '50 ml', role: 'All-over radiance cream' },
      { name: '15-in-1 24K Gold Elixir Serum', volume: '50 ml', role: 'Luminous serum step' },
    ],
  },
];

export const COMBO_RITUALS: ComboRitual[] = COMBOS;

export async function getProducts(category?: string) {

  if (!category || category === 'all') return PRODUCTS;
  return PRODUCTS.filter(p => p.categorySlug === category);
}

export async function getProductBySlug(slug: string) {
  return PRODUCTS.find(p => p.slug === slug) || null;
}

export async function getCombos(filter?: string) {
  if (!filter || filter === 'all') return COMBOS;
  return COMBOS.filter(c => c.filterCategory.toLowerCase().includes(filter.toLowerCase()));
}

export async function getComboBySlug(slug: string) {
  return COMBOS.find(c => c.slug === slug) || null;
}
