import { TECHNOLOGY_CATEGORIES, type TechnologyCategoryId } from './types';

export interface CategoryMeta {
  id: TechnologyCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  order: number;
}

export const CATEGORY_META: Record<TechnologyCategoryId, CategoryMeta> = {
  'frontend-framework': {
    id: 'frontend-framework',
    label: 'Frontend Frameworks',
    shortLabel: 'Frontend',
    description: 'UI component libraries, meta-frameworks, and client rendering engines.',
    order: 1,
  },
  backend: {
    id: 'backend',
    label: 'Backend Technologies',
    shortLabel: 'Backend',
    description: 'Server-side frameworks and runtime environments.',
    order: 2,
  },
  cms: {
    id: 'cms',
    label: 'CMS & Site Builders',
    shortLabel: 'CMS',
    description: 'Content management systems, e-commerce platforms, and visual builders.',
    order: 3,
  },
  language: {
    id: 'language',
    label: 'Programming Languages',
    shortLabel: 'Languages',
    description: 'Server and client languages confirmed through explicit runtime or asset markers.',
    order: 4,
  },
  'css-framework': {
    id: 'css-framework',
    label: 'CSS Frameworks & UI Kits',
    shortLabel: 'CSS / UI',
    description: 'Utility CSS engines, design systems, and component styling frameworks.',
    order: 5,
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics & Telemetry',
    shortLabel: 'Analytics',
    description: 'Product analytics, tag managers, session replay, and measurement tools.',
    order: 6,
  },
  hosting: {
    id: 'hosting',
    label: 'Hosting & Cloud',
    shortLabel: 'Hosting',
    description: 'Deployment platforms, edge hosting, and cloud infrastructure providers.',
    order: 7,
  },
  cdn: {
    id: 'cdn',
    label: 'CDN & Edge Networks',
    shortLabel: 'CDN',
    description: 'Content delivery networks, edge caching, and traffic routing layers.',
    order: 8,
  },
  payment: {
    id: 'payment',
    label: 'Payment Systems',
    shortLabel: 'Payments',
    description: 'Checkout SDKs, payment processors, and billing integrations.',
    order: 9,
  },
  security: {
    id: 'security',
    label: 'Security & Bot Protection',
    shortLabel: 'Security',
    description: 'CAPTCHA challenges, turnstile verification, and edge WAF markers.',
    order: 10,
  },
  database: {
    id: 'database',
    label: 'Databases & BaaS',
    shortLabel: 'Databases',
    description: 'Backend-as-a-Service and cloud databases verified through public client signals.',
    order: 11,
  },
  other: {
    id: 'other',
    label: 'Libraries, Fonts & Tools',
    shortLabel: 'Other',
    description: 'Chat widgets, marketing suites, web fonts, bundlers, and JS utilities.',
    order: 12,
  },
};

export function createEmptyCategoryCounts(): Record<TechnologyCategoryId, number> {
  const counts = {} as Record<TechnologyCategoryId, number>;
  for (const cat of TECHNOLOGY_CATEGORIES) {
    counts[cat] = 0;
  }
  return counts;
}

export function getSortedCategories(): CategoryMeta[] {
  return [...Object.values(CATEGORY_META)].sort((a, b) => a.order - b.order);
}
