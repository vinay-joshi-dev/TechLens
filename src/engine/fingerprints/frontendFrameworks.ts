import type { TechnologyFingerprint } from '../types';

export const FRONTEND_FRAMEWORK_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'react',
    name: 'React',
    category: 'frontend-framework',
    website: 'https://react.dev',
    description: 'A declarative, component-based JavaScript library for building user interfaces.',
    developerInsight:
      'Powers component trees with virtual DOM / Fiber reconciliation, hooks, and server/client rendering ecosystems.',
    related: ['nextjs', 'typescript', 'vite', 'tailwindcss'],
    minConfidenceScore: 45,
    globalPatterns: [
      {
        path: 'React.version',
        weight: 85,
        description: 'Detected React runtime global exposing its version.',
        isVersionSource: true,
      },
      {
        path: '__reactFiber',
        weight: 80,
        description: 'Detected React Fiber root attachment on DOM container.',
      },
      {
        path: '__REACT_DEVTOOLS_GLOBAL_HOOK__',
        weight: 45,
        description: 'Detected React DevTools renderer hook.',
      },
    ],
    domPatterns: [
      {
        selector: '[data-reactroot]',
        weight: 75,
        description: 'Detected React hydration marker [data-reactroot].',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/react(?:-dom)?(?:\\.production\\.min|\\.development)?\\.js',
        weight: 60,
        description: 'Detected React library script bundle.',
      },
      {
        pattern: 'unpkg\\.com/react@(\\d+\\.\\d+\\.\\d+)',
        weight: 75,
        description: 'Detected versioned React CDN script.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'frontend-framework',
    website: 'https://nextjs.org',
    description: 'Full-stack React framework supporting SSR, SSG, App Router, and React Server Components.',
    developerInsight:
      'Used for production React applications needing routing, server rendering, image optimization, and edge/API routes.',
    related: ['react', 'vercel', 'typescript', 'tailwindcss'],
    implies: [
      {
        id: 'react',
        reason: 'Next.js applications are built on React.',
        weight: 75,
      },
    ],
    minConfidenceScore: 50,
    scriptPatterns: [
      {
        pattern: '/_next/static/',
        weight: 80,
        description: 'Detected Next.js static chunk path (/_next/static/).',
      },
    ],
    cssPatterns: [
      {
        pattern: '/_next/static/css/',
        weight: 65,
        description: 'Detected Next.js compiled stylesheet asset.',
      },
    ],
    globalPatterns: [
      {
        path: '__NEXT_DATA__',
        weight: 85,
        description: 'Detected Next.js hydration payload (window.__NEXT_DATA__).',
      },
      {
        path: 'next.version',
        weight: 90,
        description: 'Detected Next.js runtime version global.',
        isVersionSource: true,
      },
    ],
    domPatterns: [
      {
        selector: '#__next',
        weight: 70,
        description: 'Detected Next.js root mount element (#__next).',
      },
    ],
    headerPatterns: [
      {
        name: 'x-powered-by',
        pattern: '^Next\\.js(?:\\s+([\\d.]+))?$',
        weight: 85,
        description: 'Detected Next.js X-Powered-By HTTP response header.',
        versionGroup: 1,
      },
    ],
    metaPatterns: [
      {
        name: 'next-head-count',
        pattern: '^\\d+$',
        weight: 65,
        description: 'Detected Next.js head manager meta tag (next-head-count).',
      },
    ],
  },
  {
    id: 'vue',
    name: 'Vue.js',
    category: 'frontend-framework',
    website: 'https://vuejs.org',
    description: 'Progressive JavaScript framework for building reactive web interfaces.',
    developerInsight:
      'Chosen for approachable single-file components, fine-grained reactivity, and flexible progressive adoption.',
    related: ['nuxt', 'vite', 'tailwindcss'],
    minConfidenceScore: 45,
    globalPatterns: [
      {
        path: 'Vue.version',
        weight: 85,
        description: 'Detected Vue runtime global exposing version.',
        isVersionSource: true,
      },
      {
        path: '__vue_app__',
        weight: 80,
        description: 'Detected Vue 3 mounted application instance (__vue_app__).',
      },
      {
        path: '__vue__',
        weight: 75,
        description: 'Detected Vue 2 component instance marker (__vue__).',
      },
      {
        path: '__VUE__',
        weight: 65,
        description: 'Detected Vue 3 runtime flag (window.__VUE__).',
      },
    ],
    htmlPatterns: [
      {
        pattern: '\\sdata-v-[a-f0-9]{6,10}(?:=|\\s|>)',
        weight: 65,
        description: 'Detected Vue scoped CSS attribute (data-v-*).',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/vue(?:\\.runtime)?(?:\\.global)?(?:\\.prod)?\\.js',
        weight: 65,
        description: 'Detected Vue.js runtime script bundle.',
      },
      {
        pattern: 'vue@(\\d+\\.\\d+\\.\\d+)',
        weight: 75,
        description: 'Detected versioned Vue.js CDN script.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'nuxt',
    name: 'Nuxt',
    category: 'frontend-framework',
    website: 'https://nuxt.com',
    description: 'Intuitive Vue meta-framework for server-rendered and static web applications.',
    developerInsight:
      'Provides file-based routing, Nitro server engine, SSR/SSG, and auto-imported Vue composables.',
    related: ['vue', 'nitro', 'typescript'],
    implies: [
      {
        id: 'vue',
        reason: 'Nuxt is built on top of Vue.js.',
        weight: 75,
      },
    ],
    minConfidenceScore: 50,
    scriptPatterns: [
      {
        pattern: '/_nuxt/',
        weight: 80,
        description: 'Detected Nuxt build asset path (/_nuxt/).',
      },
    ],
    globalPatterns: [
      {
        path: '__NUXT__',
        weight: 85,
        description: 'Detected Nuxt hydration state (window.__NUXT__).',
      },
      {
        path: '$nuxt',
        weight: 75,
        description: 'Detected Nuxt runtime instance (window.$nuxt).',
      },
    ],
    domPatterns: [
      {
        selector: '#__nuxt',
        weight: 75,
        description: 'Detected Nuxt root container (#__nuxt).',
      },
    ],
    metaPatterns: [
      {
        name: 'generator',
        pattern: 'Nuxt(?:\\s+([\\d.]+))?',
        weight: 80,
        description: 'Detected Nuxt generator meta tag.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'angular',
    name: 'Angular',
    category: 'frontend-framework',
    website: 'https://angular.dev',
    description: 'TypeScript-based platform and framework for building scalable single-page applications.',
    developerInsight:
      'Provides opinionated dependency injection, RxJS reactivity, routing, and enterprise-grade tooling.',
    related: ['typescript'],
    minConfidenceScore: 50,
    domPatterns: [
      {
        selector: '[ng-version]',
        attribute: 'ng-version',
        pattern: '([\\d.]+)',
        weight: 90,
        description: 'Detected Angular root attribute [ng-version].',
        versionGroup: 1,
      },
      {
        selector: '[_nghost]',
        weight: 60,
        description: 'Detected Angular view encapsulation host attribute.',
      },
    ],
    globalPatterns: [
      {
        path: 'angular.version.full',
        weight: 85,
        description: 'Detected AngularJS runtime version.',
        isVersionSource: true,
      },
      {
        path: 'getAllAngularRootElements',
        weight: 75,
        description: 'Detected Angular runtime helper getAllAngularRootElements.',
      },
    ],
    htmlPatterns: [
      {
        pattern: '_ngcontent-[a-z0-9-]+',
        weight: 65,
        description: 'Detected Angular component style encapsulation marker (_ngcontent-*).',
      },
    ],
  },
  {
    id: 'svelte',
    name: 'Svelte',
    category: 'frontend-framework',
    website: 'https://svelte.dev',
    description: 'Compiler-driven UI framework that converts declarative components into minimal vanilla JS.',
    developerInsight:
      'Eliminates virtual DOM overhead by compiling reactive updates at build time; often paired with SvelteKit.',
    related: ['vite', 'typescript'],
    minConfidenceScore: 50,
    htmlPatterns: [
      {
        pattern: '\\bclass="[^"]*\\bsvelte-[a-z0-9]{5,10}\\b',
        weight: 75,
        description: 'Detected Svelte scoped CSS hash class (svelte-*).',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/_app/immutable/(?:entry|chunks|nodes)/',
        weight: 80,
        description: 'Detected SvelteKit immutable build chunk path (/_app/immutable/).',
      },
    ],
    globalPatterns: [
      {
        path: '__svelte',
        weight: 80,
        description: 'Detected Svelte runtime marker (window.__svelte).',
      },
    ],
  },
  {
    id: 'astro',
    name: 'Astro',
    category: 'frontend-framework',
    website: 'https://astro.build',
    description: 'Content-first web framework with islands architecture and zero-JS-by-default output.',
    developerInsight:
      'Ideal for documentation, marketing, and content-heavy sites needing fast static HTML with selective hydration.',
    related: ['tailwindcss', 'typescript', 'vite'],
    minConfidenceScore: 50,
    metaPatterns: [
      {
        name: 'generator',
        pattern: '^Astro(?:\\s+v?([\\d.]+))?',
        weight: 90,
        description: 'Detected Astro generator meta tag.',
        versionGroup: 1,
      },
    ],
    domPatterns: [
      {
        selector: 'astro-island',
        weight: 85,
        description: 'Detected <astro-island> partial hydration custom element.',
      },
      {
        selector: '[data-astro-cid]',
        weight: 75,
        description: 'Detected Astro scoped component attribute [data-astro-cid].',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'data-astro-cid-[a-z0-9]+',
        weight: 75,
        description: 'Detected Astro scoped CSS attribute (data-astro-cid-*).',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/_astro/[a-z0-9._-]+\\.js',
        weight: 70,
        description: 'Detected Astro compiled asset path (/_astro/).',
      },
    ],
  },
];
