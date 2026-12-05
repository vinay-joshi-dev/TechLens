import type { TechnologyFingerprint } from '../types';

export const SECURITY_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'recaptcha',
    name: 'Google reCAPTCHA',
    category: 'security',
    website: 'https://www.google.com/recaptcha',
    description: 'Bot-mitigation and abuse-protection service (v2/v3/Enterprise).',
    developerInsight:
      'Protects login, signup, and payment forms from automated credential stuffing and spam.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: '(?:google\\.com|gstatic\\.com|recaptcha\\.net)/recaptcha/',
        weight: 90,
        description: 'Detected Google reCAPTCHA verification script.',
      },
    ],
    domPatterns: [
      {
        selector: '.g-recaptcha',
        weight: 85,
        description: 'Detected reCAPTCHA widget container (.g-recaptcha).',
      },
    ],
    globalPatterns: [
      {
        path: 'grecaptcha',
        weight: 85,
        description: 'Detected window.grecaptcha verification API.',
      },
    ],
  },
  {
    id: 'cloudflare-turnstile',
    name: 'Cloudflare Turnstile',
    category: 'security',
    website: 'https://www.cloudflare.com/products/turnstile/',
    description: 'Privacy-preserving, non-intrusive CAPTCHA alternative by Cloudflare.',
    developerInsight:
      'Verifies real human traffic via client challenges without visual puzzle friction.',
    related: ['cloudflare'],
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'challenges\\.cloudflare\\.com/turnstile/v(\\d+)/',
        weight: 95,
        description: 'Detected Cloudflare Turnstile script (challenges.cloudflare.com).',
        versionGroup: 1,
      },
    ],
    domPatterns: [
      {
        selector: '.cf-turnstile',
        weight: 85,
        description: 'Detected Turnstile widget container (.cf-turnstile).',
      },
    ],
    globalPatterns: [
      {
        path: 'turnstile',
        weight: 85,
        description: 'Detected window.turnstile verification API.',
      },
    ],
  },
];
