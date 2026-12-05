import type { TechnologyFingerprint } from '../types';

export const ANALYTICS_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'google-analytics',
    name: 'Google Analytics',
    category: 'analytics',
    website: 'https://analytics.google.com',
    description: 'Web analytics service tracking traffic, user journeys, and conversion events.',
    developerInsight:
      'Used to measure acquisition channels, page performance, and GA4 event funnels.',
    related: ['google-tag-manager'],
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'googletagmanager\\.com/gtag/js\\?id=(?:G|UA|AW)-[A-Z0-9-]+',
        weight: 85,
        description: 'Detected Google Analytics gtag.js loader script.',
      },
      {
        pattern: 'google-analytics\\.com/(?:analytics|ga)\\.js',
        weight: 85,
        description: 'Detected legacy Google Analytics script.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: "gtag\\(\\s*['\"]config['\"]\\s*,\\s*['\"](?:G|UA)-",
        weight: 80,
        description: 'Detected GA4/UA gtag() configuration call.',
      },
    ],
    globalPatterns: [
      {
        path: 'gtag',
        weight: 65,
        description: 'Detected window.gtag function.',
      },
      {
        path: 'ga',
        weight: 55,
        description: 'Detected legacy window.ga analytics object.',
      },
    ],
  },
  {
    id: 'google-tag-manager',
    name: 'Google Tag Manager',
    category: 'analytics',
    website: 'https://tagmanager.google.com',
    description: 'Tag management platform for deploying marketing and analytics snippets without code deploys.',
    developerInsight:
      'Centralizes third-party script loading via a dataLayer event bus.',
    related: ['google-analytics'],
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'googletagmanager\\.com/gtm\\.js\\?id=GTM-[A-Z0-9]+',
        weight: 90,
        description: 'Detected Google Tag Manager container script (gtm.js).',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'googletagmanager\\.com/ns\\.html\\?id=GTM-[A-Z0-9]+',
        weight: 85,
        description: 'Detected Google Tag Manager noscript container iframe.',
      },
    ],
    globalPatterns: [
      {
        path: 'google_tag_manager',
        weight: 85,
        description: 'Detected window.google_tag_manager runtime container.',
      },
    ],
  },
  {
    id: 'hotjar',
    name: 'Hotjar',
    category: 'analytics',
    website: 'https://www.hotjar.com',
    description: 'Behavior analytics platform providing heatmaps, session recordings, and user feedback.',
    developerInsight:
      'Helps product teams diagnose UX friction points alongside quantitative analytics.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'static\\.hotjar\\.com/c/hotjar-\\d+\\.js',
        weight: 90,
        description: 'Detected Hotjar tracking script (static.hotjar.com).',
      },
    ],
    globalPatterns: [
      {
        path: 'hj',
        weight: 65,
        description: 'Detected Hotjar global queue function (window.hj).',
      },
      {
        path: '_hjSettings',
        weight: 85,
        description: 'Detected Hotjar configuration object (window._hjSettings).',
      },
    ],
  },
  {
    id: 'mixpanel',
    name: 'Mixpanel',
    category: 'analytics',
    website: 'https://mixpanel.com',
    description: 'Event-based product analytics for user retention, funnels, and cohort analysis.',
    developerInsight:
      'Tracks structured product actions client- or server-side for SaaS activation and retention metrics.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'cdn\\.mxpnl\\.com/libs/mixpanel-([\\d.]+)',
        weight: 90,
        description: 'Detected Mixpanel CDN SDK script.',
        versionGroup: 1,
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: 'mixpanel\\.init\\(',
        weight: 80,
        description: 'Detected mixpanel.init() initialization call.',
      },
    ],
    globalPatterns: [
      {
        path: 'mixpanel',
        weight: 85,
        description: 'Detected window.mixpanel SDK global.',
      },
    ],
  },
  {
    id: 'posthog',
    name: 'PostHog',
    category: 'analytics',
    website: 'https://posthog.com',
    description: 'Open-source product OS offering analytics, session replay, feature flags, and A/B experiments.',
    developerInsight:
      'Popular among developer-led SaaS teams wanting self-hostable or unified product analytics and flags.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: '(?:us|eu|app)?\\.?(?:i\\.)?posthog\\.com/static/array\\.js',
        weight: 90,
        description: 'Detected PostHog JS SDK script.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: 'posthog\\.init\\(',
        weight: 85,
        description: 'Detected posthog.init() initialization call.',
      },
    ],
    globalPatterns: [
      {
        path: 'posthog.__loaded',
        weight: 85,
        description: 'Detected loaded PostHog client (window.posthog.__loaded).',
      },
      {
        path: 'posthog',
        weight: 70,
        description: 'Detected window.posthog SDK global.',
      },
    ],
  },
];
