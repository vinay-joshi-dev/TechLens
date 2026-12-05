import { describe, expect, it } from 'vitest';
import { detectTechnologies } from '../detector';
import type { CollectedSignals } from '../types';

function makeSignals(overrides: Partial<CollectedSignals> = {}): CollectedSignals {
  return {
    url: 'https://example.com',
    domain: 'example.com',
    title: 'Example',
    collectedAt: 1700000000000,
    htmlHead: '',
    htmlSample: '',
    scriptUrls: [],
    inlineScriptSnippets: [],
    cssUrls: [],
    cssVarNames: [],
    sampleClasses: [],
    metaTags: [],
    headers: {},
    cookieNames: [],
    globals: {},
    domMarkers: [],
    headerCaptureActive: true,
    ...overrides,
  };
}

describe('detectTechnologies pipeline', () => {
  it('detects Next.js, React, Tailwind CSS, Vercel, Stripe, and PostHog with verified versions', () => {
    const signals = makeSignals({
      url: 'https://saas-app.example.com',
      domain: 'saas-app.example.com',
      scriptUrls: [
        'https://saas-app.example.com/_next/static/chunks/main.js',
        'https://js.stripe.com/v3/',
        'https://us.i.posthog.com/static/array.js',
      ],
      cssVarNames: ['--tw-border-spacing-x', '--tw-shadow'],
      headers: {
        'x-vercel-id': 'bom1::iad1::abc123',
        'x-powered-by': 'Next.js 15.2.0',
      },
      globals: {
        __NEXT_DATA__: true,
        'React.version': '19.1.0',
        Stripe: true,
        'posthog.__loaded': true,
      },
      domMarkers: [{ selector: '#__next', matched: true }],
    });

    const result = detectTechnologies(signals);
    const byId = new Map(result.technologies.map((t) => [t.id, t]));

    expect(byId.get('nextjs')?.version).toBe('15.2.0');
    expect(byId.get('nextjs')?.confidence).toBe('high');
    expect(byId.get('react')?.version).toBe('19.1.0');
    expect(byId.get('tailwindcss')?.confidence).toBe('high');
    expect(byId.get('vercel')?.confidence).toBe('high');
    expect(byId.get('stripe')?.version).toBe('3');
    expect(byId.get('posthog')?.confidence).toBe('high');

    // Never fabricate a backend or database just because Next.js/React is present
    expect(byId.has('mongodb-atlas')).toBe(false);
    expect(byId.has('supabase')).toBe(false);
    expect(byId.has('django')).toBe(false);
    expect(byId.has('php')).toBe(false);
  });

  it('prevents false positives on a minimal static HTML page with generic class names', () => {
    const signals = makeSignals({
      htmlSample: '<html><head><title>Plain</title></head><body class="flex container hidden"><p>Hello</p></body></html>',
      sampleClasses: ['flex', 'container', 'hidden', 'header', 'nav'],
    });

    const result = detectTechnologies(signals);
    expect(result.technologies).toHaveLength(0);
  });

  it('requires >=4 Tailwind utility families when CSS variables are absent', () => {
    const weak = makeSignals({
      sampleClasses: ['px-4', 'rounded-md'],
    });
    expect(detectTechnologies(weak).technologies.some((t) => t.id === 'tailwindcss')).toBe(false);

    const strong = makeSignals({
      sampleClasses: ['px-4', 'gap-2', 'text-sm', 'bg-zinc-900', 'rounded-md', 'hover:bg-zinc-800'],
    });
    expect(detectTechnologies(strong).technologies.some((t) => t.id === 'tailwindcss')).toBe(true);
  });

  it('detects WordPress, PHP, jQuery, Google Analytics, and Cloudflare with version extraction', () => {
    const signals = makeSignals({
      metaTags: [{ name: 'generator', content: 'WordPress 6.7.1' }],
      scriptUrls: [
        'https://blog.example.com/wp-includes/js/jquery/jquery.min.js',
        'https://www.googletagmanager.com/gtag/js?id=G-ABC12345',
      ],
      headers: {
        'cf-ray': '8f1234567890-SIN',
        server: 'cloudflare',
      },
      globals: {
        'jQuery.fn.jquery': '3.7.1',
        gtag: true,
      },
    });

    const result = detectTechnologies(signals);
    const byId = new Map(result.technologies.map((t) => [t.id, t]));

    expect(byId.get('wordpress')?.version).toBe('6.7.1');
    expect(byId.get('php')?.confidence).toBe('high');
    expect(byId.get('jquery')?.version).toBe('3.7.1');
    expect(byId.get('google-analytics')?.confidence).toBe('high');
    expect(byId.get('cloudflare')?.confidence).toBe('high');
  });

  it('detects backend frameworks and databases only from explicit public markers', () => {
    const djangoSignals = makeSignals({
      htmlSample: '<input type="hidden" name="csrfmiddlewaretoken" value="abc">',
      cookieNames: ['csrftoken', 'sessionid'],
      inlineScriptSnippets: ['const sb = createClient("https://xyzabcdefghij.supabase.co", "anon")'],
    });

    const result = detectTechnologies(djangoSignals);
    const byId = new Map(result.technologies.map((t) => [t.id, t]));

    expect(byId.get('django')?.confidence).toBe('high');
    expect(byId.get('python')?.confidence).toBe('high');
    expect(byId.get('supabase')?.confidence).toBe('high');
    expect(byId.has('firebase')).toBe(false);
    expect(byId.has('mongodb-atlas')).toBe(false);
  });
});
