import type { TechnologyFingerprint } from '../types';

export const CDN_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'cdn',
    website: 'https://www.cloudflare.com',
    description: 'Global edge CDN, DNS, DDoS mitigation, and reverse proxy network.',
    developerInsight:
      'Sits in front of origins to cache assets, terminate TLS, and enforce WAF/bot protection rules.',
    related: ['cloudflare-turnstile', 'cloudflare-pages'],
    minConfidenceScore: 55,
    headerPatterns: [
      {
        name: 'cf-ray',
        pattern: '.+',
        weight: 95,
        description: 'Detected Cloudflare CF-Ray HTTP response header.',
      },
      {
        name: 'server',
        pattern: '^cloudflare$',
        weight: 90,
        description: 'Detected Server: cloudflare HTTP response header.',
      },
      {
        name: 'cf-cache-status',
        pattern: '.+',
        weight: 85,
        description: 'Detected Cloudflare CF-Cache-Status HTTP header.',
      },
    ],
    scriptPatterns: [
      {
        pattern: 'cdnjs\\.cloudflare\\.com/ajax/libs/',
        weight: 60,
        description: 'Detected Cloudflare cdnjs asset delivery URL.',
      },
      {
        pattern: 'static\\.cloudflareinsights\\.com/beacon\\.min\\.js',
        weight: 80,
        description: 'Detected Cloudflare Web Analytics beacon script.',
      },
    ],
    cookiePatterns: [
      {
        namePattern: '^(?:__cf_bm|cf_clearance)$',
        weight: 75,
        description: 'Detected Cloudflare edge protection cookie name.',
      },
    ],
  },
  {
    id: 'fastly',
    name: 'Fastly',
    category: 'cdn',
    website: 'https://www.fastly.com',
    description: 'Programmable edge cloud CDN built on Varnish and WebAssembly Compute.',
    developerInsight:
      'Delivers instant cache purging, streaming media delivery, and VCL/Compute edge logic.',
    minConfidenceScore: 55,
    headerPatterns: [
      {
        name: 'x-fastly-request-id',
        pattern: '.+',
        weight: 95,
        description: 'Detected X-Fastly-Request-ID HTTP response header.',
      },
      {
        name: 'fastly-restarts',
        pattern: '^\\d+$',
        weight: 85,
        description: 'Detected Fastly-Restarts HTTP response header.',
      },
      {
        name: 'x-served-by',
        pattern: '^cache-[a-z0-9-]+',
        weight: 75,
        description: 'Detected Fastly edge cache POP in X-Served-By header.',
      },
    ],
  },
  {
    id: 'akamai',
    name: 'Akamai',
    category: 'cdn',
    website: 'https://www.akamai.com',
    description: 'Enterprise global CDN, edge security, and cloud delivery platform.',
    developerInsight:
      'Used by high-traffic enterprises for edge caching, bot management, and global traffic routing.',
    minConfidenceScore: 60,
    headerPatterns: [
      {
        name: 'x-akamai-transformed',
        pattern: '.+',
        weight: 90,
        description: 'Detected X-Akamai-Transformed HTTP response header.',
      },
      {
        name: 'akamai-grn',
        pattern: '.+',
        weight: 90,
        description: 'Detected Akamai-GRN HTTP response header.',
      },
      {
        name: 'server',
        pattern: 'AkamaiGHost',
        weight: 90,
        description: 'Detected Server: AkamaiGHost HTTP header.',
      },
    ],
    scriptPatterns: [
      {
        pattern: '\\.akamaized\\.net/|\\.akamaihd\\.net/',
        weight: 75,
        description: 'Detected Akamai CDN asset origin (*.akamaized.net).',
      },
    ],
  },
];
