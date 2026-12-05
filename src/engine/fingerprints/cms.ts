import type { TechnologyFingerprint } from '../types';

export const CMS_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'wordpress',
    name: 'WordPress',
    category: 'cms',
    website: 'https://wordpress.org',
    description: 'Open-source PHP content management system powering blogs, marketing sites, and stores.',
    developerInsight:
      'Offers an extensible plugin/theme architecture, block editor (Gutenberg), and REST/GraphQL headless modes.',
    related: ['php', 'jquery'],
    implies: [
      {
        id: 'php',
        reason: 'WordPress core runs on PHP.',
        weight: 75,
      },
    ],
    minConfidenceScore: 50,
    metaPatterns: [
      {
        name: 'generator',
        pattern: 'WordPress\\s*([\\d.]+)?',
        weight: 90,
        description: 'Detected WordPress generator meta tag.',
        versionGroup: 1,
      },
    ],
    htmlPatterns: [
      {
        pattern: '/wp-(?:content|includes)/',
        weight: 80,
        description: 'Detected WordPress /wp-content/ or /wp-includes/ paths.',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/wp-(?:content|includes)/.*(?:ver=([\\d.]+))?',
        weight: 80,
        description: 'Detected WordPress script asset under /wp-content/ or /wp-includes/.',
      },
    ],
    cssVarPatterns: [
      {
        pattern: '^--wp--preset--',
        weight: 70,
        description: 'Detected WordPress Gutenberg block CSS custom properties (--wp--preset--*).',
      },
    ],
    domPatterns: [
      {
        selector: '#wpadminbar',
        weight: 85,
        description: 'Detected WordPress admin bar element (#wpadminbar).',
      },
      {
        selector: '[class*="wp-block-"]',
        weight: 60,
        description: 'Detected WordPress Gutenberg block class (wp-block-*).',
      },
    ],
    globalPatterns: [
      {
        path: 'wp',
        weight: 55,
        description: 'Detected window.wp global namespace.',
      },
    ],
  },
  {
    id: 'shopify',
    name: 'Shopify',
    category: 'cms',
    website: 'https://www.shopify.com',
    description: 'Managed cloud e-commerce platform for online storefronts and point-of-sale.',
    developerInsight:
      'Handles checkout, inventory, CDN delivery, and Liquid/Hydrogen storefront rendering.',
    related: ['cloudflare'],
    minConfidenceScore: 50,
    globalPatterns: [
      {
        path: 'Shopify.shop',
        weight: 90,
        description: 'Detected Shopify storefront runtime (window.Shopify.shop).',
      },
    ],
    scriptPatterns: [
      {
        pattern: 'cdn\\.shopify\\.com/',
        weight: 80,
        description: 'Detected Shopify CDN asset URL (cdn.shopify.com).',
      },
    ],
    headerPatterns: [
      {
        name: 'x-shopify-stage',
        pattern: '.+',
        weight: 85,
        description: 'Detected X-Shopify-Stage HTTP response header.',
      },
    ],
    domPatterns: [
      {
        selector: '[data-shopify]',
        weight: 75,
        description: 'Detected Shopify DOM marker [data-shopify].',
      },
    ],
  },
  {
    id: 'webflow',
    name: 'Webflow',
    category: 'cms',
    website: 'https://webflow.com',
    description: 'Visual web design platform and hosted CMS outputting semantic HTML/CSS/JS.',
    developerInsight:
      'Used by marketing and design teams to ship responsive sites without manual frontend build pipelines.',
    related: ['cloudflare'],
    minConfidenceScore: 50,
    metaPatterns: [
      {
        name: 'generator',
        pattern: '^Webflow$',
        weight: 90,
        description: 'Detected Webflow generator meta tag.',
      },
    ],
    domPatterns: [
      {
        selector: '[data-wf-domain]',
        weight: 85,
        description: 'Detected Webflow domain attribute [data-wf-domain].',
      },
      {
        selector: '[data-wf-page]',
        weight: 80,
        description: 'Detected Webflow page attribute [data-wf-page].',
      },
    ],
    scriptPatterns: [
      {
        pattern: 'website-files\\.com/.*webflow',
        weight: 80,
        description: 'Detected Webflow runtime script on website-files.com.',
      },
    ],
    globalPatterns: [
      {
        path: 'Webflow',
        weight: 85,
        description: 'Detected window.Webflow runtime object.',
      },
    ],
  },
  {
    id: 'wix',
    name: 'Wix',
    category: 'cms',
    website: 'https://www.wix.com',
    description: 'Cloud-based website builder and managed hosting platform.',
    developerInsight:
      'Renders dynamic managed sites via Wix Thunderbolt / static CDN assets.',
    minConfidenceScore: 50,
    metaPatterns: [
      {
        name: 'generator',
        pattern: 'Wix\\.com Website Builder',
        weight: 90,
        description: 'Detected Wix generator meta tag.',
      },
    ],
    scriptPatterns: [
      {
        pattern: 'static\\.parastorage\\.com/',
        weight: 85,
        description: 'Detected Wix Parastorage CDN script.',
      },
    ],
    globalPatterns: [
      {
        path: 'wixBiSession',
        weight: 85,
        description: 'Detected Wix runtime telemetry object (window.wixBiSession).',
      },
    ],
    headerPatterns: [
      {
        name: 'x-wix-request-id',
        pattern: '.+',
        weight: 90,
        description: 'Detected X-Wix-Request-Id HTTP header.',
      },
    ],
  },
  {
    id: 'drupal',
    name: 'Drupal',
    category: 'cms',
    website: 'https://www.drupal.org',
    description: 'Enterprise open-source PHP content management framework.',
    developerInsight:
      'Favored for complex content modeling, multi-site governance, and granular role-based permissions.',
    related: ['php'],
    implies: [
      {
        id: 'php',
        reason: 'Drupal runs on PHP.',
        weight: 75,
      },
    ],
    minConfidenceScore: 55,
    metaPatterns: [
      {
        name: 'generator',
        pattern: '^Drupal\\s*([\\d.]+)?',
        weight: 90,
        description: 'Detected Drupal generator meta tag.',
        versionGroup: 1,
      },
    ],
    headerPatterns: [
      {
        name: 'x-generator',
        pattern: 'Drupal\\s*([\\d.]+)?',
        weight: 90,
        description: 'Detected Drupal X-Generator HTTP header.',
        versionGroup: 1,
      },
      {
        name: 'x-drupal-cache',
        pattern: '.+',
        weight: 80,
        description: 'Detected X-Drupal-Cache HTTP header.',
      },
    ],
    globalPatterns: [
      {
        path: 'Drupal',
        weight: 80,
        description: 'Detected window.Drupal JavaScript namespace.',
      },
    ],
    htmlPatterns: [
      {
        pattern: '/sites/(?:default|all)/(?:files|themes|modules)/',
        weight: 75,
        description: 'Detected Drupal /sites/default/ directory structure.',
      },
    ],
  },
  {
    id: 'ghost',
    name: 'Ghost',
    category: 'cms',
    website: 'https://ghost.org',
    description: 'Modern open-source Node.js publishing platform for blogs, newsletters, and memberships.',
    developerInsight:
      'Delivers fast Handlebars or headless publishing with built-in member subscriptions.',
    related: ['nodejs'],
    implies: [
      {
        id: 'nodejs',
        reason: 'Ghost is built on Node.js.',
        weight: 70,
      },
    ],
    minConfidenceScore: 55,
    metaPatterns: [
      {
        name: 'generator',
        pattern: '^Ghost\\s*([\\d.]+)?',
        weight: 95,
        description: 'Detected Ghost generator meta tag.',
        versionGroup: 1,
      },
    ],
    htmlPatterns: [
      {
        pattern: '/assets/built/(?:screen|casper|source)\\.css|/content/images/',
        weight: 50,
        description: 'Detected Ghost theme /content/images/ or /assets/built/ path.',
      },
    ],
    globalPatterns: [
      {
        path: 'Ghost',
        weight: 75,
        description: 'Detected window.Ghost global marker.',
      },
    ],
  },
];
