import type { TechnologyFingerprint } from '../types';

export const OTHER_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'google-fonts',
    name: 'Google Fonts',
    category: 'other',
    website: 'https://fonts.google.com',
    description: 'Web font hosting service delivering optimized variable and static font families.',
    developerInsight:
      'Provides CDN-cached typography via fonts.googleapis.com and fonts.gstatic.com.',
    minConfidenceScore: 55,
    cssPatterns: [
      {
        pattern: 'fonts\\.googleapis\\.com/css',
        weight: 90,
        description: 'Detected Google Fonts stylesheet link (fonts.googleapis.com).',
      },
    ],
    domPatterns: [
      {
        selector: 'link[href*="fonts.googleapis.com"]',
        weight: 85,
        description: 'Detected Google Fonts <link> element.',
      },
    ],
  },
  {
    id: 'jquery',
    name: 'jQuery',
    category: 'other',
    website: 'https://jquery.com',
    description: 'Fast, small, and feature-rich JavaScript library for DOM traversal and AJAX.',
    developerInsight:
      'Frequently present in legacy applications, WordPress themes, and Bootstrap 4 stacks.',
    related: ['wordpress', 'bootstrap'],
    minConfidenceScore: 55,
    globalPatterns: [
      {
        path: 'jQuery.fn.jquery',
        weight: 90,
        description: 'Detected jQuery runtime version (jQuery.fn.jquery).',
        isVersionSource: true,
      },
      {
        path: '$.fn.jquery',
        weight: 85,
        description: 'Detected $.fn.jquery version string.',
        isVersionSource: true,
      },
    ],
    scriptPatterns: [
      {
        pattern: 'jquery(?:-([\\d.]+))?(?:\\.min|\\.slim\\.min)?\\.js',
        weight: 75,
        description: 'Detected jQuery library script.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'lodash',
    name: 'Lodash',
    category: 'other',
    website: 'https://lodash.com',
    description: 'Modern JavaScript utility library delivering modularity, performance, and data helpers.',
    developerInsight:
      'Detected when window._.VERSION or lodash CDN scripts are exposed.',
    minConfidenceScore: 60,
    globalPatterns: [
      {
        path: '_.VERSION',
        weight: 80,
        description: 'Detected Lodash global version (window._.VERSION).',
        isVersionSource: true,
      },
    ],
    scriptPatterns: [
      {
        pattern: 'lodash(?:\\.min)?\\.js|lodash@([\\d.]+)',
        weight: 80,
        description: 'Detected Lodash script asset.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'axios',
    name: 'Axios',
    category: 'other',
    website: 'https://axios-http.com',
    description: 'Promise-based HTTP client for the browser and Node.js.',
    developerInsight:
      'Detected when window.axios or Axios CDN scripts are present.',
    minConfidenceScore: 60,
    globalPatterns: [
      {
        path: 'axios.VERSION',
        weight: 85,
        description: 'Detected Axios runtime version (window.axios.VERSION).',
        isVersionSource: true,
      },
    ],
    scriptPatterns: [
      {
        pattern: 'axios(?:\\.min)?\\.js|axios@([\\d.]+)',
        weight: 80,
        description: 'Detected Axios HTTP client script.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'threejs',
    name: 'Three.js',
    category: 'other',
    website: 'https://threejs.org',
    description: 'Cross-browser 3D WebGL/WebGPU graphics library for interactive scenes.',
    developerInsight:
      'Powers 3D product viewers, data visualizations, and WebGL experiences.',
    minConfidenceScore: 60,
    globalPatterns: [
      {
        path: 'THREE.REVISION',
        weight: 90,
        description: 'Detected Three.js revision global (window.THREE.REVISION).',
        isVersionSource: true,
      },
    ],
    scriptPatterns: [
      {
        pattern: 'three(?:\\.min|\\.module)?\\.js|three@([\\d.]+)',
        weight: 75,
        description: 'Detected Three.js script bundle.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'intercom',
    name: 'Intercom',
    category: 'other',
    website: 'https://www.intercom.com',
    description: 'Customer messaging, live chat, and in-app support widget platform.',
    developerInsight:
      'Embeds customer support messenger and product tour triggers in SaaS apps.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'widget\\.intercom\\.io/widget/',
        weight: 90,
        description: 'Detected Intercom messenger widget script.',
      },
    ],
    globalPatterns: [
      {
        path: 'Intercom',
        weight: 80,
        description: 'Detected window.Intercom messenger API.',
      },
    ],
    domPatterns: [
      {
        selector: '#intercom-container',
        weight: 85,
        description: 'Detected Intercom messenger container (#intercom-container).',
      },
    ],
  },
  {
    id: 'crisp',
    name: 'Crisp Chat',
    category: 'other',
    website: 'https://crisp.chat',
    description: 'Live chat and customer messaging widget for websites and SaaS products.',
    developerInsight:
      'Loaded via client.crisp.chat and controlled through window.$crisp.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'client\\.crisp\\.chat/l\\.js',
        weight: 90,
        description: 'Detected Crisp Chat loader script (client.crisp.chat).',
      },
    ],
    globalPatterns: [
      {
        path: '$crisp',
        weight: 85,
        description: 'Detected window.$crisp SDK array.',
      },
    ],
    domPatterns: [
      {
        selector: '.crisp-client',
        weight: 85,
        description: 'Detected Crisp Chat DOM container (.crisp-client).',
      },
    ],
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    category: 'other',
    website: 'https://www.hubspot.com',
    description: 'CRM, marketing automation, analytics, and live chat platform.',
    developerInsight:
      'Tracks marketing attribution, forms, and live support chat via js.hs-scripts.com.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'js\\.hs-scripts\\.com/|js\\.hsforms\\.net/',
        weight: 90,
        description: 'Detected HubSpot tracking or forms script.',
      },
    ],
    globalPatterns: [
      {
        path: 'HubSpotConversations',
        weight: 85,
        description: 'Detected HubSpot Conversations chat global.',
      },
    ],
    domPatterns: [
      {
        selector: '#hubspot-messages-iframe-container',
        weight: 85,
        description: 'Detected HubSpot chat iframe container.',
      },
    ],
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'other',
    website: 'https://vite.dev',
    description: 'Next-generation frontend build tool with instant ESM dev server and Rollup bundling.',
    developerInsight:
      'Detected via Vite dev client / preamble globals or explicit Vite modulepreload patterns.',
    related: ['react', 'vue', 'svelte', 'astro'],
    minConfidenceScore: 60,
    scriptPatterns: [
      {
        pattern: '/@vite/client',
        weight: 90,
        description: 'Detected Vite development HMR client script (/@vite/client).',
      },
    ],
    globalPatterns: [
      {
        path: '__vite_plugin_react_preamble_installed__',
        weight: 85,
        description: 'Detected Vite React plugin preamble global.',
      },
    ],
  },
  {
    id: 'webpack',
    name: 'Webpack',
    category: 'other',
    website: 'https://webpack.js.org',
    description: 'Static module bundler for modern JavaScript applications.',
    developerInsight:
      'Detected when webpack chunk runtime arrays or __webpack_require__ are exposed on window.',
    minConfidenceScore: 60,
    globalPatterns: [
      {
        path: '__webpack_require__',
        weight: 80,
        description: 'Detected window.__webpack_require__ bundler runtime.',
      },
      {
        path: 'webpackChunk',
        weight: 75,
        description: 'Detected window.webpackChunk runtime queue.',
      },
    ],
  },
];
