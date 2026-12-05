import type { TechnologyFingerprint } from '../types';

export const HOSTING_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'hosting',
    website: 'https://vercel.com',
    description: 'Frontend cloud platform for edge deployments, serverless functions, and Next.js hosting.',
    developerInsight:
      'Provides instant git previews, edge caching, and native optimization for Next.js, Astro, and Vite apps.',
    related: ['nextjs', 'astro'],
    minConfidenceScore: 55,
    headerPatterns: [
      {
        name: 'x-vercel-id',
        pattern: '.+',
        weight: 95,
        description: 'Detected X-Vercel-Id HTTP response header.',
      },
      {
        name: 'server',
        pattern: '^Vercel$',
        weight: 90,
        description: 'Detected Server: Vercel HTTP response header.',
      },
      {
        name: 'x-vercel-cache',
        pattern: '.+',
        weight: 85,
        description: 'Detected X-Vercel-Cache HTTP response header.',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/_vercel/insights/script\\.js|va\\.vercel-scripts\\.com',
        weight: 80,
        description: 'Detected Vercel Analytics/Insights script.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'https?://[a-z0-9-]+\\.vercel\\.app',
        weight: 60,
        description: 'Detected vercel.app deployment URL reference.',
      },
    ],
  },
  {
    id: 'netlify',
    name: 'Netlify',
    category: 'hosting',
    website: 'https://www.netlify.com',
    description: 'Modern web hosting and serverless platform with edge functions and automated CI/CD.',
    developerInsight:
      'Commonly hosts Jamstack, Astro, static, and serverless-backed frontend applications.',
    minConfidenceScore: 55,
    headerPatterns: [
      {
        name: 'x-nf-request-id',
        pattern: '.+',
        weight: 95,
        description: 'Detected X-NF-Request-ID HTTP response header.',
      },
      {
        name: 'server',
        pattern: '^Netlify$',
        weight: 90,
        description: 'Detected Server: Netlify HTTP response header.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'https?://[a-z0-9-]+\\.netlify\\.app',
        weight: 60,
        description: 'Detected netlify.app deployment URL reference.',
      },
    ],
  },
  {
    id: 'aws',
    name: 'Amazon Web Services (AWS)',
    category: 'hosting',
    website: 'https://aws.amazon.com',
    description: 'Cloud infrastructure platform spanning S3, CloudFront, EC2, Lambda, and API Gateway.',
    developerInsight:
      'Detected through explicit AWS CloudFront/S3/ELB headers or *.amazonaws.com / *.cloudfront.net asset origins.',
    minConfidenceScore: 55,
    headerPatterns: [
      {
        name: 'x-amz-cf-id',
        pattern: '.+',
        weight: 90,
        description: 'Detected AWS CloudFront X-Amz-Cf-Id HTTP header.',
      },
      {
        name: 'x-amz-request-id',
        pattern: '.+',
        weight: 90,
        description: 'Detected AWS S3/API X-Amz-Request-Id HTTP header.',
      },
      {
        name: 'server',
        pattern: '^(?:AmazonS3|awselb/2\\.0|CloudFront)$',
        weight: 90,
        description: 'Detected AWS infrastructure Server HTTP header.',
      },
      {
        name: 'via',
        pattern: 'CloudFront',
        weight: 80,
        description: 'Detected CloudFront proxy signature in Via header.',
      },
    ],
    scriptPatterns: [
      {
        pattern: '\\.(?:amazonaws\\.com|cloudfront\\.net)/',
        weight: 70,
        description: 'Detected AWS S3 or CloudFront asset script origin.',
      },
    ],
    cssPatterns: [
      {
        pattern: '\\.(?:amazonaws\\.com|cloudfront\\.net)/',
        weight: 65,
        description: 'Detected AWS S3 or CloudFront stylesheet origin.',
      },
    ],
  },
  {
    id: 'firebase-hosting',
    name: 'Firebase Hosting',
    category: 'hosting',
    website: 'https://firebase.google.com/docs/hosting',
    description: 'Fast, global static and dynamic web hosting backed by Google Cloud.',
    developerInsight:
      'Often paired with Firebase Auth/Firestore and identified via /__/firebase/ reserved URLs or *.web.app domains.',
    related: ['firebase'],
    minConfidenceScore: 60,
    scriptPatterns: [
      {
        pattern: '/__/firebase/(?:([\\d.]+)/)?firebase-',
        weight: 90,
        description: 'Detected Firebase Hosting reserved /__/firebase/ SDK path.',
        versionGroup: 1,
      },
    ],
    headerPatterns: [
      {
        name: 'x-firebase-hosting',
        pattern: '.+',
        weight: 90,
        description: 'Detected X-Firebase-Hosting HTTP header.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'https?://[a-z0-9-]+\\.(?:web\\.app|firebaseapp\\.com)',
        weight: 65,
        description: 'Detected Firebase Hosting (*.web.app / *.firebaseapp.com) reference.',
      },
    ],
  },
  {
    id: 'cloudflare-pages',
    name: 'Cloudflare Pages',
    category: 'hosting',
    website: 'https://pages.cloudflare.com',
    description: 'JAMstack and full-stack edge hosting running on Cloudflare Workers global network.',
    developerInsight:
      'Deploys static sites and edge functions directly to Cloudflare points of presence.',
    related: ['cloudflare'],
    minConfidenceScore: 60,
    headerPatterns: [
      {
        name: 'x-cf-pages',
        pattern: '.+',
        weight: 90,
        description: 'Detected Cloudflare Pages response header.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'https?://[a-z0-9-]+\\.pages\\.dev',
        weight: 70,
        description: 'Detected Cloudflare Pages (*.pages.dev) deployment reference.',
      },
    ],
  },
];
