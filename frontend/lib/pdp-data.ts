export interface DistinctiveBadge {
  icon: string;
  text: string;
}

export interface ProductQuestion {
  q: string;
  a: string;
  linkText?: string;
  linkHref?: string;
}

export interface PdpProductItem {
  id: string;
  name: string;
  shortName: string;
  categoryName: string;
  formula: string;
  frenchSubtitle: string;
  netContents: string;
  origPrice: number;
  salePrice: number;
  badge: string;
  img: string;
  rating: number;
  reviews: number;
  description: string;
  whatItDoes: string;
  distinctiveBadges: DistinctiveBadge[];
  actives: string;
  ritual: string;
  ritualIntro: string;
  ritualLinkText?: string;
  ritualLinkHref?: string;
  twoQuestions: ProductQuestion[];
  inci: string;
}

export const PDP_PRODUCTS: Record<string, PdpProductItem> = {
  'gold-elixir': {
    id: 'gold-elixir',
    name: '15-in-1 24K Gold Elixir Serum',
    shortName: '15-in-1 24K Gold Elixir Serum',
    categoryName: 'Serums',
    formula: 'Formula N° 01 · Serum',
    frenchSubtitle: 'A gold-flecked serum for radiance and hydration.',
    netContents: '50 ml / 1.69 fl. oz.',
    origPrice: 4250,
    salePrice: 1699,
    badge: 'House signature',
    img: 'assets/prod-gold-elixir.png',
    rating: 0,
    reviews: 0,
    description:
      'A turn of the bottle sets fine flakes of 24K gold in motion. On skin, the Elixir has a light, silky glide. Vitamin C, niacinamide, peptides, and hyaluronic acid come together in a multi-active serum for a fresh, luminous-looking complexion. A few drops before cream give the formula a place of its own in the morning ritual.',
    whatItDoes:
      'Brings hydration and radiance care into one serum step. Choose the Elixir when you want a fresh-looking finish and a more concise routine.',
    distinctiveBadges: [
      { icon: 'ph-flag', text: 'Formulated in France' },
      { icon: 'ph-sparkle', text: '24K gold flakes' },
      { icon: 'ph-drop', text: 'Silky serum' },
      { icon: 'ph-sun', text: 'Radiance care' },
    ],
    actives:
      'Vitamin C and niacinamide feature in the radiance formula alongside peptides and hyaluronic acid. The suspended 24K gold gives the Elixir its unmistakable visual signature.',
    ritual:
      'Smooth over clean skin before moisturiser, using the amount indicated on your pack.',
    ritualIntro: 'Follow with PDRN Collagen Jelly Cream for a cool, light moisturising finish.',
    twoQuestions: [
      {
        q: 'Elixir or Radiance Cream?',
        a: 'Choose the Elixir if you enjoy a serum beneath your existing moisturiser. Choose the Vitamin C Cream if you prefer radiance care in a daily cream.',
      },
      {
        q: 'What gives the bottle its gold appearance?',
        a: 'Fine flakes of 24K gold are visible in suspension. Turn the bottle gently to see them catch the light.',
      },
    ],
    inci:
      'Aqua (Water), Glycerin, Niacinamide, Gold (24K Gold Flakes), Sodium Hyaluronate, Palmitoyl Tripeptide-1, Palmitoyl Tetrapeptide-7, Centella Asiatica Extract, Rosa Damascena Flower Water, Panthenol, Tocopherol, Phenoxyethanol, Ethylhexylglycerin.',
  },
  'spot-corrector': {
    id: 'spot-corrector',
    name: '377 Tone & Dark Spot Corrector',
    shortName: '377 Tone & Dark Spot Corrector',
    categoryName: 'Creams & correctors',
    formula: 'Formula N° 02 · Dark spot corrector',
    frenchSubtitle: 'Focused care for visible dark marks.',
    netContents: '30 ml / 1.01 fl. oz.',
    origPrice: 3650,
    salePrice: 1445,
    badge: 'Targeted care',
    img: 'assets/prod-spot-corrector.png',
    rating: 0,
    reviews: 0,
    description:
      'A blemish has passed. One area on the cheek still draws your eye. The 377 Corrector was created for this particular concern. Its focused formula helps improve the appearance of dark spots and lingering post-blemish marks, with the natural colour of your complexion as its reference.',
    whatItDoes:
      'Helps visible differences in tone look less pronounced over time. Choose it when the area you want to care for is easy to point to.',
    distinctiveBadges: [
      { icon: 'ph-flag', text: 'Formulated in France' },
      { icon: 'ph-flask', text: '377 active' },
      { icon: 'ph-crosshair', text: 'Targeted care' },
      { icon: 'ph-sparkle', text: 'Uneven tone' },
    ],
    actives:
      '377, tranexamic acid, arbutin, and niacinamide come together in a formula dedicated to the appearance of uneven tone.',
    ritual:
      'Follow the directions on your pack for placement and frequency. Finish daytime skincare with sunscreen.',
    ritualIntro:
      'Choose the Corrector for particular marks. For dullness across the face, explore the Vitamin C Niacinamide Radiance Cream.',
    twoQuestions: [
      {
        q: 'Can I use it for an active blemish?',
        a: 'Its purpose is the appearance of a mark that remains after a blemish has passed.',
      },
      {
        q: 'Does this aim to change my natural skin tone?',
        a: 'The aim is a more even-looking complexion in your own skin tone.',
      },
    ],
    inci:
      'Aqua (Water), Butylene Glycol, Phenylethyl Resorcinol (377), Tranexamic Acid, Niacinamide, Alpha-Arbutin, Dipotassium Glycyrrhizate, Sodium Hyaluronate, Hydroxyethylcellulose, Caprylyl Glycol, Phenoxyethanol.',
  },
  'collagen-mask': {
    id: 'collagen-mask',
    name: 'PDRN Pink-Vita Collagen Deep Mask',
    shortName: 'PDRN Pink-Vita Collagen Deep Mask',
    categoryName: 'Masks',
    formula: 'Formula N° 03 · Hydration mask',
    frenchSubtitle: 'An occasional mask for skin that craves moisture.',
    netContents: '4 Masks',
    origPrice: 3650,
    salePrice: 1445,
    badge: 'Mask ritual',
    img: 'assets/prod-collagen-mask.png',
    rating: 0,
    reviews: 0,
    description:
      'Before an occasion or at the end of a long week, there are evenings when skincare deserves a little more time. Pink-Vita pairs PDRN and collagen in a dedicated mask ritual for skin that feels thirsty and looks tired. Set aside a moment for a softer, fresher-looking complexion.',
    whatItDoes:
      'Gives your existing routine an occasional hydration step for skin that feels short of moisture and looks less supple.',
    distinctiveBadges: [
      { icon: 'ph-flag', text: 'Formulated in France' },
      { icon: 'ph-dna', text: 'PDRN & collagen' },
      { icon: 'ph-moon', text: 'Mask ritual' },
      { icon: 'ph-drop', text: 'Hydration care' },
    ],
    actives:
      'PDRN, collagen, and hyaluronic acid feature in Pink-Vita, the mask expression of the Orelli hydration collection.',
    ritual:
      'Apply and remove according to your pack. Follow its stated wear time and finishing instructions.',
    ritualIntro:
      'Jelly Cream is the daily moisturiser. Pink-Vita is the one to reach for when you want to devote an evening to hydration.',
    twoQuestions: [
      {
        q: 'Can I use it before an occasion?',
        a: 'If Pink-Vita is already familiar to your skin, the evening before an occasion is a natural time to enjoy it.',
      },
      {
        q: 'How long should I wear it?',
        a: 'Use the wear time printed on your exact pack.',
      },
    ],
    inci:
      'Aqua (Water), Glycerin, Sodium DNA (PDRN), Hydrolyzed Collagen, Sodium Hyaluronate, Cyanocobalamin (Vitamin B12), Betaine, Ceramide NP, Centella Asiatica Extract, Allantoin, Adenosine, Ethylhexylglycerin.',
  },
  'jelly-cream': {
    id: 'jelly-cream',
    name: 'PDRN Collagen Jelly Cream',
    shortName: 'PDRN Collagen Jelly Cream',
    categoryName: 'Creams & correctors',
    formula: 'Formula N° 04 · Daily moisturiser',
    frenchSubtitle: 'Daily hydration with a light, fresh touch.',
    netContents: '50 ml / 1.69 fl. oz.',
    origPrice: 3950,
    salePrice: 1575,
    badge: 'Jelly texture',
    img: 'assets/prod-jelly-cream.png',
    rating: 0,
    reviews: 0,
    description:
      'A fingertip lifts the jelly. Its cool surface gives way, then glides over the cheek in a light layer. PDRN Collagen Jelly Cream was created for skin that feels tight and a wearer who loves the feeling of bare skin. The finish is fresh, soft, and dewy.',
    whatItDoes:
      'Provides daily moisture and helps skin look supple. An appealing choice when richer creams feel heavier than you enjoy.',
    distinctiveBadges: [
      { icon: 'ph-flag', text: 'Formulated in France' },
      { icon: 'ph-dna', text: 'PDRN' },
      { icon: 'ph-drop', text: 'Light jelly texture' },
      { icon: 'ph-drop', text: 'Daily moisture' },
    ],
    actives:
      'PDRN features alongside peptides, panthenol, and hyaluronic acid in the house’s daily jelly moisturiser.',
    ritual:
      'Smooth over the face as your moisturising step, following the directions on your pack. Apply after serum if you use one.',
    ritualIntro:
      'Wear it on its own as a moisturiser or after the 24K Gold Elixir for a light finish.',
    twoQuestions: [
      {
        q: 'Is it a cream or a mask?',
        a: 'It is a daily moisturiser with a jelly texture.',
      },
      {
        q: 'Which Orelli product gives me an occasional hydration treatment?',
        a: 'Discover the PDRN Pink-Vita Collagen Deep Mask.',
        linkText: 'PDRN Pink-Vita Collagen Deep Mask',
        linkHref: '/product/pdrn-bio-collagen-x-pink-vita-repair-mask',
      },
    ],
    inci:
      'Aqua (Water), Glycerin, Sodium DNA (PDRN), Panthenol, Sodium Hyaluronate, Soluble Collagen, Squalane, Ceramide NP, Butyrospermum Parkii (Shea) Butter, Caprylic/Capric Triglyceride, Carbomer, Arginine.',
  },
  'retinol-collagen': {
    id: 'retinol-collagen',
    name: 'Retinol Collagen Advanced Repair Day & Night Cream',
    shortName: 'Retinol Collagen Advanced Repair Day & Night Cream',
    categoryName: 'Creams & correctors',
    formula: 'Formula N° 05 · Retinol cream',
    frenchSubtitle: 'A silky cream for fine lines and uneven-looking texture.',
    netContents: '50 ml / 1.69 fl. oz.',
    origPrice: 3650,
    salePrice: 1445,
    badge: 'Texture care',
    img: 'assets/prod-retinol-collagen.png',
    rating: 0,
    reviews: 0,
    description:
      'Sometimes the first change is the way make-up settles on the cheek. Sometimes it is a fine line that catches the afternoon light. This silky cream pairs encapsulated retinol with hydrolysed collagen to help refine the appearance of fine lines and uneven skin texture with continued use.',
    whatItDoes:
      'Offers ongoing care for a skin surface that appears less smooth. Choose it when texture is the detail you notice first.',
    distinctiveBadges: [
      { icon: 'ph-flag', text: 'Formulated in France' },
      { icon: 'ph-flask', text: 'Encapsulated retinol' },
      { icon: 'ph-feather', text: 'Silky cream' },
      { icon: 'ph-sparkle', text: 'Texture care' },
    ],
    actives:
      'Encapsulated retinol is the featured active, accompanied by hydrolysed collagen and hyaluronic acid.',
    ritual:
      'Follow the pack directions for amount, frequency, and time of application. Observe the precautions and daytime sun-protection guidance supplied with your product.',
    ritualIntro:
      'Give retinol a consistent place in your routine. If you are new to the ingredient, begin with the Journal guide',
    ritualLinkText: 'Before your first retinol cream.',
    ritualLinkHref: '/blogs/retinol-for-beginners',
    twoQuestions: [
      {
        q: 'How often should I use it?',
        a: 'Follow the introduction and frequency stated on your pack.',
      },
      {
        q: 'How does it differ from the Radiance Cream?',
        a: 'Retinol Collagen focuses on fine lines and surface texture. The Vitamin C Cream focuses on overall dullness.',
      },
    ],
    inci:
      'Aqua (Water), Caprylic/Capric Triglyceride, Retinol (Encapsulated), Hydrolyzed Collagen, Sodium Hyaluronate, Panthenol, Bisabolol, Allantoin, Tocopherol, Cetearyl Olivate, Sorbitan Olivate, Phenoxyethanol.',
  },
  'vitc-cream': {
    id: 'vitc-cream',
    name: 'Vitamin C Niacinamide Radiance Cream',
    shortName: 'Vitamin C Niacinamide Radiance Cream',
    categoryName: 'Creams & correctors',
    formula: 'Formula N° 06 · Radiance cream',
    frenchSubtitle: 'A daily cream for all-over radiance.',
    netContents: '50 ml / 1.69 fl. oz.',
    origPrice: 3200,
    salePrice: 1275,
    badge: 'Daily radiance',
    img: 'assets/prod-vitc-cream.png',
    rating: 0,
    reviews: 0,
    description:
      'Some mornings there is no single mark to point to. It is the whole complexion that looks a little flat. This lightweight cream pairs vitamin C with niacinamide for a fresher, more even-looking appearance in one familiar gesture.',
    whatItDoes:
      'Helps improve the appearance of overall dullness and uneven tone. Choose it when you want radiance care across the face.',
    distinctiveBadges: [
      { icon: 'ph-flag', text: 'Formulated in France' },
      { icon: 'ph-sun', text: 'Vitamin C' },
      { icon: 'ph-shield-check', text: 'Niacinamide' },
      { icon: 'ph-sparkle', text: 'Daily radiance' },
    ],
    actives:
      'Vitamin C and niacinamide are the signature pairing. Arbutin also features in this daily radiance formula.',
    ritual:
      'Apply to clean skin according to the directions on your pack. Follow with sunscreen during the day.',
    ritualIntro:
      'Use as your chosen radiance step. If you enjoy a serum, apply it before cream.',
    twoQuestions: [
      {
        q: 'Do I need to buy the Elixir as well?',
        a: 'The cream can be your daily radiance step on its own.',
      },
      {
        q: 'What should I choose for one persistent mark?',
        a: 'Discover the 377 Tone & Dark Spot Corrector for more focused care.',
        linkText: '377 Tone & Dark Spot Corrector',
        linkHref: '/product/377-tone-and-dark-spot-corrector',
      },
    ],
    inci:
      'Aqua (Water), 3-O-Ethyl Ascorbic Acid (Vitamin C), Niacinamide, Alpha-Arbutin, Glycerin, Simmondsia Chinensis (Jojoba) Seed Oil, Sodium Hyaluronate, Panthenol, Tocopherol, Xanthan Gum, Ethylhexylglycerin.',
  },
};

export const PDP_TIMELINES_AND_GALENICS: Record<
  string,
  {
    galenic: {
      title: string;
      behavior: string;
      tags: string[];
    };
  }
> = {
  'gold-elixir': {
    galenic: {
      title: 'Silky & fluid serum',
      behavior:
        'Silky and fluid. In the bottle, fine gold catches the light. On the fingertips, the serum spreads in a thin, even layer.',
      tags: ['Silky serum', 'Suspended 24K flakes', 'Light finish', 'Morning & evening'],
    },
  },
  'spot-corrector': {
    galenic: {
      title: 'Focused cream treatment',
      behavior:
        'A cream treatment for focused tone care, designed to fit into an established routine.',
      tags: ['Cream treatment', 'Targeted application', 'Fits any routine'],
    },
  },
  'collagen-mask': {
    galenic: {
      title: 'Close-contact sheet mask',
      behavior: 'A close-contact mask worn for the time indicated on your pack.',
      tags: ['Close-contact fit', 'Mask ritual', 'Evening care'],
    },
  },
  'jelly-cream': {
    galenic: {
      title: 'Light jelly moisturiser',
      behavior: 'Light on contact as it spreads, with a soft sheen on the skin.',
      tags: ['Light touch', 'Jelly texture', 'Soft sheen', 'Daily moisture'],
    },
  },
  'retinol-collagen': {
    galenic: {
      title: 'Silky day & night cream',
      behavior: 'A silky cream that smooths evenly over the skin.',
      tags: ['Silky cream', 'Even glide', 'Texture care'],
    },
  },
  'vitc-cream': {
    galenic: {
      title: 'Lightweight radiance cream',
      behavior: 'Light and smooth, with an even finish across the skin.',
      tags: ['Lightweight feel', 'Smooth finish', 'Morning ready'],
    },
  },
};

export interface RitualStepItem {
  stepNum: string;
  stepRole: string;
  productId: string;
  isCurrent?: boolean;
  action: string;
  synergy: string;
}

export const RITUAL_CONFIGS: Record<string, RitualStepItem[]> = {
  'gold-elixir': [
    {
      stepNum: 'I',
      stepRole: 'Step I · Target',
      productId: 'spot-corrector',
      action: 'For particular dark marks',
      synergy: 'Apply gently to localized spots before spreading serum across the whole complexion.',
    },
    {
      stepNum: 'II',
      stepRole: 'Step II · Serum',
      productId: 'gold-elixir',
      isCurrent: true,
      action: 'Radiance & hydration',
      synergy: 'A few drops smoothed over clean skin before cream give the formula a place of its own.',
    },
    {
      stepNum: 'III',
      stepRole: 'Step III · Moisturise',
      productId: 'jelly-cream',
      action: 'Cool, light moisturising finish',
      synergy: 'Follow with PDRN Collagen Jelly Cream for a cool, light moisturising finish.',
    },
  ],
  'spot-corrector': [
    {
      stepNum: 'I',
      stepRole: 'Step I · Corrector',
      productId: 'spot-corrector',
      isCurrent: true,
      action: 'Focused care for dark marks',
      synergy: 'Choose the Corrector for particular marks where one area draws your eye.',
    },
    {
      stepNum: 'II',
      stepRole: 'Step II · Serum',
      productId: 'gold-elixir',
      action: 'Silky radiance serum',
      synergy: 'Multi-active hydration serum to layer smoothly if you enjoy a serum step.',
    },
    {
      stepNum: 'III',
      stepRole: 'Step III · Radiance Cream',
      productId: 'vitc-cream',
      action: 'All-over radiance care',
      synergy: 'For dullness across the face, explore the Vitamin C Niacinamide Radiance Cream.',
    },
  ],
  'collagen-mask': [
    {
      stepNum: 'I',
      stepRole: 'Step I · Serum',
      productId: 'gold-elixir',
      action: 'Silky hydration layer',
      synergy: 'Optional serum step on evenings before moisturiser or mask care.',
    },
    {
      stepNum: 'II',
      stepRole: 'Step II · Mask Ritual',
      productId: 'collagen-mask',
      isCurrent: true,
      action: 'Evening hydration devotion',
      synergy: 'Reach for Pink-Vita when you want to devote an evening to hydration.',
    },
    {
      stepNum: 'III',
      stepRole: 'Step III · Daily Moisturiser',
      productId: 'jelly-cream',
      action: 'Daily jelly hydration',
      synergy: 'Jelly Cream is the daily moisturiser for light, fresh hydration morning and night.',
    },
  ],
  'jelly-cream': [
    {
      stepNum: 'I',
      stepRole: 'Step I · Serum',
      productId: 'gold-elixir',
      action: 'Optional serum step',
      synergy: 'Wear Jelly Cream on its own or after the 24K Gold Elixir for a light finish.',
    },
    {
      stepNum: 'II',
      stepRole: 'Step II · Moisturiser',
      productId: 'jelly-cream',
      isCurrent: true,
      action: 'Daily jelly moisture',
      synergy: 'Glides over the cheek in a light, smooth layer leaving skin soft and dewy.',
    },
    {
      stepNum: 'III',
      stepRole: 'Step III · Evening Mask',
      productId: 'collagen-mask',
      action: 'Occasional hydration ritual',
      synergy: 'Pair with PDRN Pink-Vita Collagen Deep Mask when skin asks for extra moisture.',
    },
  ],
  'retinol-collagen': [
    {
      stepNum: 'I',
      stepRole: 'Step I · Target',
      productId: 'spot-corrector',
      action: 'Focused tone care',
      synergy: 'For lingering post-blemish marks where one area stands out.',
    },
    {
      stepNum: 'II',
      stepRole: 'Step II · Serum',
      productId: 'gold-elixir',
      action: 'Silky hydration cushion',
      synergy: 'Adds a light serum layer beneath cream as part of a considered routine.',
    },
    {
      stepNum: 'III',
      stepRole: 'Step III · Texture Cream',
      productId: 'retinol-collagen',
      isCurrent: true,
      action: 'Fine lines & surface texture',
      synergy: 'Give retinol a consistent place in your routine according to pack guidance.',
    },
  ],
  'vitc-cream': [
    {
      stepNum: 'I',
      stepRole: 'Step I · Corrector',
      productId: 'spot-corrector',
      action: 'For one persistent mark',
      synergy: 'Discover the 377 Tone & Dark Spot Corrector for more focused care.',
    },
    {
      stepNum: 'II',
      stepRole: 'Step II · Serum',
      productId: 'gold-elixir',
      action: 'Pre-cream serum layer',
      synergy: 'If you enjoy a serum, smooth on a few drops before cream.',
    },
    {
      stepNum: 'III',
      stepRole: 'Step III · Day Cream',
      productId: 'vitc-cream',
      isCurrent: true,
      action: 'All-over radiance care',
      synergy: 'Lightweight vitamin C and niacinamide in one familiar daily gesture.',
    },
  ],
};
