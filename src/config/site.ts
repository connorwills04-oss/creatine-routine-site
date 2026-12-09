/**
 * SINGLE SOURCE OF TRUTH for brand, nav, formulas and unknown facts.
 * - The brand name lives ONLY in `brand.name`. Never hardcode it elsewhere.
 * - Every "[bracketed]" string is an unknown. Do not invent values; render with <Tbd>.
 */
export const site = {
  brand: {
    name: 'Loop',
    descriptor: 'the daily creatine loop',
  },
  /** Pre-launch: emits <meta name="robots" content="noindex, nofollow">. Set false at launch. */
  noindex: true,
  /** Home is the wordmark, so it is not listed here. */
  nav: [
    { label: 'Starter kit', href: '/product/' },
    { label: 'Science', href: '/science/' },
    { label: 'About', href: '/about/' },
    { label: 'FAQ', href: '/faq/' },
  ],
  tagline: 'Sharper days. Deeper nights.',
  /** The loop line: the AM to PM cycle, said once. */
  loopLine: 'Morning. Night. Repeat.',
  /** Clock times the routine is drawn at on the loop (24 h). Used for placement on the dial, not as instructions. */
  times: { am: 7, pm: 21 },
  fdaDisclaimer:
    'These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.',
  formulas: {
    am: {
      name: 'AM',
      label: 'Morning stick',
      ingredients: [
        { name: 'Creatine monohydrate', dose: '2.5 g' },
        { name: 'Caffeine', dose: '100 mg' },
        { name: 'L-theanine', dose: '200 mg' },
      ],
      flavor: '[AM flavor]',
    },
    pm: {
      name: 'PM',
      label: 'Night stick',
      ingredients: [
        { name: 'Creatine monohydrate', dose: '2.5 g' },
        { name: 'Magnesium bisglycinate', dose: '200 mg elemental magnesium' },
      ],
      flavor: '[PM flavor]',
    },
  },
  /**
   * Prices are not final (a $79 / $89 / $99 preorder test is pending; the leading option is $99 a month,
   * or $267 for a 3-month prepay). Leave bracketed until decided: the site renders "Price TBA".
   * When set, use display strings such as '$99'. Shopify prices replace these at runtime once connected.
   */
  pricing: {
    monthly: '[price]',
    prepay3: '[price]',
  },
  /** How the kit arrives. Plain labelled glass jars ship with the second order, then refills. */
  kit: {
    firstOrder: 'A month of morning and night sticks.',
    secondOrder: 'Your refill, plus two glass jars to keep the sticks in.',
    after: 'Refills every month. The jars stay.',
  },
  legal: {
    name: 'Prooformance LLC (Idaho)',
    email: 'connor@prooformance.com',
  },
  unknowns: {
    shipDate: '[ship date]',
    labPartner: '[lab partner]',
    shippingRegions: '[shipping regions]',
    returnPolicy: '[return policy]',
    sticksPerPack: '[sticks per pack]',
    packagingColors: '[packaging colors]',
    chargeTiming: '[charge timing]',
    skipCancel: '[skip and cancel terms]',
    tested: '[what is tested]',
  },
  shopify: {
    storeDomain: import.meta.env.PUBLIC_SHOPIFY_STORE_DOMAIN ?? '',
    storefrontToken: import.meta.env.PUBLIC_SHOPIFY_STOREFRONT_TOKEN ?? '',
    apiVersion: '2025-01',
    handles: { kit: 'starter-kit', refill: 'refill' },
  },
} as const;

/** Public sales switch. False until preorders open. The site does not take payment while this is false. */
export const preordersOpen: boolean = false;
/** True once a real brand name replaces the bracketed placeholder. */
export const brandNamed: boolean = !site.brand.name.startsWith('[');
/** What the site calls itself in the nav, footer and titles. Falls back to the descriptor until the name is final. */
export const brandLabel: string = brandNamed ? site.brand.name : 'The Creatine Routine';

export type Formula = (typeof site.formulas)['am' | 'pm'];

/** True once both PUBLIC_SHOPIFY_* env vars are set. The cart agent should check this. */
export const shopifyConfigured: boolean = Boolean(
  site.shopify.storeDomain && site.shopify.storefrontToken,
);
