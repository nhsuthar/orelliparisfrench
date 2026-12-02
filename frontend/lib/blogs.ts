export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  category: string;
  readTime: string;
  coverImage: string;
  excerpt: string;
  content: string;
  recommendedProducts?: Array<{
    name: string;
    price: string;
    link: string;
    img: string;
    formula: string;
  }>;
}

export const BLOGS: BlogPost[] = [
  {
    id: "retinol-vs-anti-ageing",
    slug: "retinol-vs-anti-ageing",
    title: "Retinol vs Other Anti-Ageing Ingredients",
    date: "25 Nov 2025",
    category: "Skincare Science",
    readTime: "6 min read",
    coverImage: "/assets/blog-retinol-vs-antiageing.png",
    excerpt: "How does retinol compare with other anti-ageing ingredients like bakuchiol, peptides, vitamin C and hyaluronic acid? We deconstruct the cellular mechanisms, clinical benchmarks, and layering synergy.",
    content: `
      <p>If retinol is so often called the gold standard for ageing skin, why does every skincare shelf also promise results from peptides, vitamin C, bakuchiol and niacinamide? Are these simply gentler substitutes, or do they do something retinol does not? Comparing retinol with other anti-ageing ingredients is less about crowning a winner and more about understanding which job each one does, so you can choose what suits your skin, climate and patience.</p>
      <h2>What Makes Retinol Different</h2>
      <p>Retinol belongs to the retinoid family, a group of vitamin A derivatives. In the skin, retinol is converted step by step into retinoic acid, the form that acts on skin cells. Retinoids stand out because they have been studied for decades for the look of sun-related ageing. With consistent use, they are associated with smoother-looking texture, softer-looking lines, and more even-looking tone.</p>
      <h2>How Retinol Compares with Bakuchiol</h2>
      <p>Bakuchiol is often marketed as 'nature’s retinol'. Derived from the seeds of the Psoralea corylifolia plant, it does not share retinol’s chemical structure, but studies suggest it can activate similar genetic pathways in the skin. The main advantage is tolerance: bakuchiol rarely causes the redness, peeling, or dryness associated with early retinol use.</p>
      <h2>Layering Strategy: Synergistic Harmony</h2>
      <p>Rather than pitting these ingredients against each other, Parisian formulation science advocates for cyclical synergy: protect during the day with Vitamin C and broad-spectrum sunscreen, and rebuild at night with encapsulated retinol buffered by bio-identical ceramides.</p>
    `,
    recommendedProducts: [
      { name: "Retinol Collagen Firming Cream", price: "₹1,899.00", link: "/products/retinol-collagen", img: "/assets/prod-retinol-collagen.png", formula: "Formula N° 05 • Advanced Collagen Matrix" },
      { name: "Vitamin C Niacinamide Cream", price: "₹1,275.00", link: "/products/vitc-cream", img: "/assets/prod-vitc-cream.png", formula: "Formula N° 06 • Daytime Shield & Radiance" }
    ]
  },
  {
    id: "science-of-24k-gold",
    slug: "science-of-24k-gold",
    title: "Gold in suspension",
    date: "15 Nov 2025",
    category: "The Orelli Journal",
    readTime: "5 min read",
    coverImage: "/assets/prod-gold-elixir.png",
    excerpt: "Inside the house Elixir, from the movement in the bottle to the gesture before cream.",
    content: `
      <p>In the lexicon of Haute Parfumerie and French cellular cosmetics, few elements command as much reverence and intrigue as suspension-grade 24K colloidal gold. Long prized by ancient European apothecaries for its purifying vitality, modern bio-cellular science has illuminated the precise biophysical mechanisms through which gold nanoparticles rejuvenate dermal architecture.</p>
      <h2>1. The Cellular Energetics of Gold Nanoparticles</h2>
      <p>At the nanoscale, 24K elemental gold exhibits surface plasmon resonance—a phenomenon whereby free electrons oscillate coherently in resonance with incident light. When applied topically in our bio-compatible lipid suspension, these microscopic gold particles act as electron conduits across the stratum corneum, promoting mitochondrial bioenergetics and ATP synthesis.</p>
      <h2>2. Neutralizing Reactive Oxygen Species (ROS)</h2>
      <p>24K gold operates as an inert yet potent catalytic antioxidant. It neutralizes free radicals without undergoing chemical depletion, safeguarding fragile telomeres and shielding the cell's genetic matrix from premature senescence.</p>
      <h2>3. The Multi-Dimensional Prism Effect</h2>
      <p>Beyond cellular health, 24K colloidal gold provides instantaneous cosmetic gratification. The sub-micron gold platelets scatter ambient light across a warm spectrum—neutralizing cool sallow undertones and creating what French cosmetic chemists term <em>l’éclat doré</em>: an ethereal, soft-focus diffusion that blurs fine lines without synthetic silicas.</p>
    `,
    recommendedProducts: [
      { name: "24K Gold Radiance Elixir 15-IN-1", price: "₹1,699.00", link: "/products/gold-elixir", img: "/assets/prod-gold-elixir.png", formula: "Formula N° 01 • Advanced Treatment" },
      { name: "Advanced Repair Ritual (Combo)", price: "₹4,495.00", link: "/rituals", img: "/assets/combo-advanced-repair.png", formula: "Complete 3-Piece Atelier Set" }
    ]
  },
  {
    id: "salmon-pdrn-revolution",
    slug: "salmon-pdrn-revolution",
    title: "One ingredient, two rituals",
    date: "10 Nov 2025",
    category: "The Orelli Journal",
    readTime: "4 min read",
    coverImage: "/assets/prod-collagen-mask.png",
    excerpt: "The daily jelly and the evening mask. Two ways to discover PDRN.",
    content: `
      <p>Across Parisian dermatology clinics and advanced aesthetic institutes, one bio-marine macromolecule has emerged as the definitive breakthrough in epidermal regeneration: Salmon PDRN (Polydeoxyribonucleotide).</p>
      <h2>The Adenosine A2A Receptor Pathway</h2>
      <p>Unlike conventional sheet mask humectants that merely coat the epidermal surface, PDRN activates the cell-surface Adenosine A2A receptor. This triggers fibroblast proliferation, stimulates endogenous Collagen Type I & III synthesis, and rapidly calms pro-inflammatory cytokines.</p>
      <h2>The Hydrogel Matrix: Why 30 Minutes Changes Everything</h2>
      <p>In the Salmon PDRN Bio-Collagen Daily Mask, PDRN is fused with marine collagen into a temperature-sensitive bio-cellulose hydrogel that visibly clears as active polymers migrate directly into dermal layers.</p>
    `,
    recommendedProducts: [
      { name: "PDRN BIO Collagen X Pink Vita Mask", price: "₹1,299.00", link: "/products/collagen-mask", img: "/assets/prod-collagen-mask.png", formula: "Formula N° 03 • Bio-Cellulose Hydrogel" },
      { name: "Glass-Skin Hydration Ritual (Combo)", price: "₹4,495.00", link: "/rituals", img: "/assets/combo-glass-skin.png", formula: "Complete 3-Piece Atelier Set" }
    ]
  },
  {
    id: "deconstructing-symwhite-377",
    slug: "deconstructing-symwhite-377",
    title: "The mark that remains",
    date: "05 Nov 2025",
    category: "The Orelli Journal",
    readTime: "3 min read",
    coverImage: "/assets/prod-spot-corrector.png",
    excerpt: "Why a particular dark spot calls for a different choice from all-over dullness.",
    content: `
      <p>Uneven pigmentation and stubborn sun spots remain among the most persistent cosmetic frustrations worldwide. While older interventions relied on harsh, potentially irritating agents, modern cosmetic chemistry has found its gold standard in SymWhite 377 (Phenylethyl Resorcinol).</p>
      <h2>22x Benchmarked Clinical Efficacy</h2>
      <p>Inspired by natural pinosylvin from Scotch pine, SymWhite 377 docks directly into the catalytic pocket of tyrosinase, demonstrating 22 times greater potency than kojic acid and 100 times greater potency than beta-arbutin without causing cytotoxic rebound darkening.</p>
    `,
    recommendedProducts: [
      { name: "377 Tone & Dark Spot Corrector", price: "₹1,599.00", link: "/products/spot-corrector", img: "/assets/prod-spot-corrector.png", formula: "Formula N° 02 • Targeted Correction" },
      { name: "Tone Refinement Ritual (Combo)", price: "₹4,195.00", link: "/rituals", img: "/assets/combo-tone-refinement.png", formula: "Complete 3-Piece Atelier Set" }
    ]
  },
  {
    id: "retinol-and-sunscreen",
    slug: "retinol-and-sunscreen",
    title: "Retinol and Sunscreen: Why Both Matter",
    date: "24 Nov 2025",
    category: "Daily Rituals",
    readTime: "4 min read",
    coverImage: "/assets/blog-retinol-sunscreen.png",
    excerpt: "Retinol and broad-spectrum sunscreen are the non-negotiable pillars of dermatological preservation. Learn why cellular turnover demands uncompromising photoprotection.",
    content: `
      <p>Retinol and broad-spectrum sunscreen are the non-negotiable dual pillars of dermatological preservation. Accelerating cellular turnover without photoprotection leaves vulnerable nascent cells exposed to UV damage. Pairing evening retinoids with daily broad-spectrum SPF preserves youthful collagen integrity.</p>
    `
  },
  {
    id: "retinol-and-moisturizer",
    slug: "retinol-and-moisturizer",
    title: "Retinol and Moisturizer: How to Build a Comfortable Routine",
    date: "23 Nov 2025",
    category: "Formulation Guide",
    readTime: "5 min read",
    coverImage: "/assets/blog-retinol-moisturizer.jpeg",
    excerpt: "Learn how to pair encapsulated retinol and barrier moisturizers for maximum dermal comfort: buffering techniques, sandwich methods, and moisture-locking regimens.",
    content: `
      <p>Learn how to pair encapsulated retinol and barrier moisturizers for maximum dermal comfort: buffering techniques, sandwich methods, and moisture-locking regimens with bio-identical ceramides and squalane.</p>
    `
  },
  {
    id: "how-often-to-use-retinol",
    slug: "how-often-to-use-retinol",
    title: "How Often Should You Use Retinol?",
    date: "20 Nov 2025",
    category: "Ritual Dosage",
    readTime: "5 min read",
    coverImage: "/assets/blog-how-often-retinol.jpeg",
    excerpt: "Application frequency depends on skin barrier integrity, climate, and formulation strength. Discover how to pace your cellular renewal from once a week to daily mastery.",
    content: `
      <p>Application frequency depends on skin barrier integrity, climate, and formulation strength. Discover how to pace your cellular renewal from once a week to daily mastery without disrupting the acid mantle.</p>
    `
  },
  {
    id: "how-to-introduce-retinol",
    slug: "how-to-introduce-retinol",
    title: "How to Introduce Retinol Without Overdoing It",
    date: "19 Nov 2025",
    category: "Atelier Advice",
    readTime: "5 min read",
    coverImage: "/assets/blog-introduce-retinol.png",
    excerpt: "Avoid redness, retinization irritation, and barrier peeling through gradual progressive exposure, lipid buffering, and biomimetic skin priming.",
    content: `
      <p>Avoid redness, retinization irritation, and barrier peeling through gradual progressive exposure, lipid buffering, and biomimetic skin priming.</p>
    `
  },
  {
    id: "retinol-for-beginners",
    slug: "retinol-for-beginners",
    title: "Before your first retinol cream",
    date: "18 Nov 2025",
    category: "The Orelli Journal",
    readTime: "4 min read",
    coverImage: "/assets/blog-retinol-beginners.png",
    excerpt: "Starting your retinoid journey requires patience, pea-sized micro-dosing, and gentle encapsulated botanicals to awaken collagen synthesis without distress.",
    content: `
      <p>Starting your retinoid journey requires patience, pea-sized micro-dosing, and gentle encapsulated botanicals to awaken collagen synthesis without distress.</p>
    `
  }
];

export async function getBlogs(category?: string) {
  if (!category || category === 'all') return BLOGS;
  return BLOGS.filter(b => b.category.toLowerCase().includes(category.toLowerCase()));
}

export async function getBlogBySlug(slug: string) {
  return BLOGS.find(b => b.slug === slug || b.id === slug) || null;
}
