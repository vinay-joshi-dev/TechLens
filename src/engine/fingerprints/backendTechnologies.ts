import type { TechnologyFingerprint } from '../types';

export const BACKEND_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'backend',
    website: 'https://nodejs.org',
    description: 'Cross-platform JavaScript runtime environment built on Chrome V8.',
    developerInsight:
      'Confirmed only when explicit server runtime headers or Node framework headers are present.',
    related: ['express', 'nextjs', 'javascript'],
    minConfidenceScore: 60,
    headerPatterns: [
      {
        name: 'x-powered-by',
        pattern: '^Express$',
        weight: 65,
        description: 'Detected Express HTTP header indicating a Node.js server runtime.',
      },
      {
        name: 'server',
        pattern: '\\bNode\\.js(?:/([\\d.]+))?',
        weight: 85,
        description: 'Detected Node.js Server HTTP response header.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'express',
    name: 'Express',
    category: 'backend',
    website: 'https://expressjs.com',
    description: 'Minimal and flexible Node.js web application framework.',
    developerInsight:
      'Provides lightweight HTTP routing and middleware pipelines for Node.js APIs and server-rendered apps.',
    related: ['nodejs', 'javascript'],
    implies: [
      {
        id: 'nodejs',
        reason: 'Express runs on the Node.js runtime.',
        weight: 75,
      },
    ],
    minConfidenceScore: 65,
    headerPatterns: [
      {
        name: 'x-powered-by',
        pattern: '^Express$',
        weight: 90,
        description: 'Detected "X-Powered-By: Express" HTTP response header.',
      },
    ],
    cookiePatterns: [
      {
        namePattern: '^connect\\.sid$',
        weight: 70,
        description: 'Detected Express session cookie (connect.sid).',
      },
    ],
  },
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'backend',
    website: 'https://laravel.com',
    description: 'Expressive PHP web application framework with batteries-included routing, ORM, and queues.',
    developerInsight:
      'Widely used for rapid full-stack PHP backends with Blade templates or Inertia/API frontends.',
    related: ['php'],
    implies: [
      {
        id: 'php',
        reason: 'Laravel is a PHP framework.',
        weight: 80,
      },
    ],
    minConfidenceScore: 60,
    cookiePatterns: [
      {
        namePattern: '^laravel_session$',
        weight: 85,
        description: 'Detected Laravel session cookie name (laravel_session).',
      },
      {
        namePattern: '^XSRF-TOKEN$',
        weight: 30,
        description: 'Detected XSRF-TOKEN cookie commonly paired with Laravel.',
      },
    ],
    headerPatterns: [
      {
        name: 'set-cookie',
        pattern: '\\blaravel_session\\b',
        weight: 85,
        description: 'Detected laravel_session cookie in Set-Cookie header.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'name="csrf-token"[^>]+content="[A-Za-z0-9+/=]{30,}"',
        weight: 25,
        description: 'Detected Laravel-style CSRF meta token.',
      },
    ],
  },
  {
    id: 'django',
    name: 'Django',
    category: 'backend',
    website: 'https://www.djangoproject.com',
    description: 'High-level Python web framework encouraging rapid development and clean pragmatic design.',
    developerInsight:
      'Includes an ORM, admin interface, authentication, and CSRF protection out of the box.',
    related: ['python'],
    implies: [
      {
        id: 'python',
        reason: 'Django is a Python web framework.',
        weight: 80,
      },
    ],
    minConfidenceScore: 60,
    cookiePatterns: [
      {
        namePattern: '^csrftoken$',
        weight: 55,
        description: 'Detected Django CSRF cookie name (csrftoken).',
      },
      {
        namePattern: '^sessionid$',
        weight: 35,
        description: 'Detected Django default session cookie name (sessionid).',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'name="csrfmiddlewaretoken"',
        weight: 85,
        description: 'Detected Django hidden CSRF input (csrfmiddlewaretoken).',
      },
      {
        pattern: '/static/admin/(?:css|js)/',
        weight: 70,
        description: 'Detected Django admin static asset path.',
      },
    ],
  },
  {
    id: 'rails',
    name: 'Ruby on Rails',
    category: 'backend',
    website: 'https://rubyonrails.org',
    description: 'Convention-over-configuration full-stack web framework written in Ruby.',
    developerInsight:
      'Combines ActiveRecord, ActionPack, and Turbo/Hotwire for productive monolithic web development.',
    related: ['ruby'],
    implies: [
      {
        id: 'ruby',
        reason: 'Ruby on Rails is written in Ruby.',
        weight: 80,
      },
    ],
    minConfidenceScore: 60,
    metaPatterns: [
      {
        name: 'csrf-param',
        pattern: '^authenticity_token$',
        weight: 80,
        description: 'Detected Rails authenticity_token CSRF meta tag.',
      },
    ],
    headerPatterns: [
      {
        name: 'x-runtime',
        pattern: '^\\d+\\.\\d+$',
        weight: 30,
        description: 'Detected Rails-style X-Runtime response header.',
      },
      {
        name: 'x-powered-by',
        pattern: 'Phusion Passenger',
        weight: 55,
        description: 'Detected Phusion Passenger header commonly serving Rails.',
      },
    ],
    scriptPatterns: [
      {
        pattern: '/assets/application-[a-f0-9]{16,}\\.js',
        weight: 55,
        description: 'Detected Rails Sprockets/Propshaft fingerprinted asset bundle.',
      },
    ],
  },
];
