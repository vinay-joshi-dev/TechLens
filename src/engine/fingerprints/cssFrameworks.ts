import type { TechnologyFingerprint } from '../types';

export const CSS_FRAMEWORK_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    category: 'css-framework',
    website: 'https://tailwindcss.com',
    description: 'Utility-first CSS framework for rapidly building custom user interfaces.',
    developerInsight:
      'Verified via Tailwind internal CSS custom properties (--tw-*), official CDN script, or >=4 distinct Tailwind utility families to avoid false positives.',
    related: ['react', 'nextjs', 'astro', 'vite'],
    minConfidenceScore: 55,
    cssVarPatterns: [
      {
        pattern: '^--tw-(?:border-spacing-x|ring-offset-shadow|translate-x|shadow|gradient-from|ease|font-)',
        weight: 85,
        description: 'Detected Tailwind CSS internal custom properties (--tw-*).',
      },
    ],
    scriptPatterns: [
      {
        pattern: 'cdn\\.tailwindcss\\.com',
        weight: 90,
        description: 'Detected Tailwind CSS Play CDN script.',
      },
    ],
    cssUtilityThreshold: {
      minMatchedFamilies: 4,
      weight: 65,
      description: 'Detected multiple distinct Tailwind CSS utility class families in DOM.',
      families: [
        { label: 'spacing', pattern: '^(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb)-(?:\\d+(?:\\.5)?|px|auto)$' },
        { label: 'flex/grid-gap', pattern: '^gap-(?:x-|y-)?\\d+(?:\\.5)?$' },
        { label: 'typography', pattern: '^text-(?:xs|sm|base|lg|xl|2xl|3xl|zinc-\\d+|slate-\\d+|gray-\\d+)$' },
        { label: 'background', pattern: '^bg-(?:white|black|transparent|zinc-\\d+|slate-\\d+|gray-\\d+|blue-\\d+)$' },
        { label: 'radius', pattern: '^rounded(?:-(?:sm|md|lg|xl|2xl|full))?$' },
        { label: 'border', pattern: '^border-(?:zinc-\\d+|slate-\\d+|gray-\\d+|t|b|l|r)$' },
        { label: 'responsive/state', pattern: '^(?:sm|md|lg|xl|hover|focus|dark):' },
      ],
    },
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap',
    category: 'css-framework',
    website: 'https://getbootstrap.com',
    description: 'Popular responsive front-end CSS and JS component toolkit.',
    developerInsight:
      'Provides pre-styled grid systems, modals, dropdowns, and utility classes with broad browser compatibility.',
    minConfidenceScore: 55,
    cssPatterns: [
      {
        pattern: 'bootstrap(?:\\.min)?\\.css|bootstrap@([\\d.]+)',
        weight: 85,
        description: 'Detected Bootstrap stylesheet asset.',
        versionGroup: 1,
      },
    ],
    scriptPatterns: [
      {
        pattern: 'bootstrap(?:\\.bundle)?(?:\\.min)?\\.js|bootstrap@([\\d.]+)',
        weight: 80,
        description: 'Detected Bootstrap JavaScript bundle.',
        versionGroup: 1,
      },
    ],
    cssVarPatterns: [
      {
        pattern: '^--bs-(?:blue|primary|body-bg|breakpoint-|gutter-x)$',
        weight: 80,
        description: 'Detected Bootstrap 5 CSS custom properties (--bs-*).',
      },
    ],
  },
  {
    id: 'material-ui',
    name: 'Material UI (MUI)',
    category: 'css-framework',
    website: 'https://mui.com',
    description: 'Comprehensive React component library implementing Google Material Design.',
    developerInsight:
      'Offers accessible, themeable React UI components backed by Emotion or Pigment CSS.',
    related: ['react', 'typescript'],
    minConfidenceScore: 55,
    domPatterns: [
      {
        selector: '[class*="MuiBox-root"], [class*="MuiButton-root"]',
        weight: 85,
        description: 'Detected Material UI component class prefix (Mui*-root).',
      },
      {
        selector: '[data-mui-color-scheme]',
        weight: 80,
        description: 'Detected Material UI color scheme attribute [data-mui-color-scheme].',
      },
    ],
    cssVarPatterns: [
      {
        pattern: '^--mui-',
        weight: 80,
        description: 'Detected Material UI CSS variables (--mui-*).',
      },
    ],
    htmlPatterns: [
      {
        pattern: '\\bclass="[^"]*\\bMui(?:Typography|Paper|Button|Stack|Grid)-root\\b',
        weight: 75,
        description: 'Detected Material UI generated component classes in HTML.',
      },
    ],
  },
  {
    id: 'bulma',
    name: 'Bulma',
    category: 'css-framework',
    website: 'https://bulma.io',
    description: 'Modern, pure-CSS flexbox framework with readable semantic class names.',
    developerInsight:
      'Requires zero JavaScript and provides clean modifier classes such as .is-primary and .columns.',
    minConfidenceScore: 60,
    cssPatterns: [
      {
        pattern: 'bulma(?:\\.min)?\\.css|bulma@([\\d.]+)',
        weight: 85,
        description: 'Detected Bulma stylesheet URL.',
        versionGroup: 1,
      },
    ],
    cssVarPatterns: [
      {
        pattern: '^--bulma-',
        weight: 85,
        description: 'Detected Bulma v1 CSS custom properties (--bulma-*).',
      },
    ],
    cssUtilityThreshold: {
      minMatchedFamilies: 4,
      weight: 65,
      description: 'Detected multiple Bulma semantic layout and modifier classes.',
      families: [
        { label: 'columns', pattern: '^columns$' },
        { label: 'column', pattern: '^column$' },
        { label: 'is-modifier', pattern: '^is-(?:primary|link|info|success|warning|danger|light|dark)$' },
        { label: 'navbar', pattern: '^navbar-(?:brand|menu|item|burger)$' },
        { label: 'hero', pattern: '^hero(?:-body)?$' },
      ],
    },
  },
];
