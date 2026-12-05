import { describe, expect, it } from 'vitest';
import { detectTechnologies } from '../detector';
import type { CollectedSignals } from '../types';

function signals(overrides: Partial<CollectedSignals>): CollectedSignals {
  return {
    url: 'https://test.dev',
    domain: 'test.dev',
    title: 'Test',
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

describe('Comprehensive 12-Category Fingerprint Coverage', () => {
  it('detects Vue, Nuxt, Angular, Svelte, and Astro', () => {
    const nuxt = detectTechnologies(
      signals({
        scriptUrls: ['https://app.dev/_nuxt/entry.js'],
        globals: { __NUXT__: true, 'Vue.version': '3.5.13' },
      }),
    );
    expect(nuxt.technologies.find((t) => t.id === 'nuxt')?.confidence).toBe('high');
    expect(nuxt.technologies.find((t) => t.id === 'vue')?.version).toBe('3.5.13');

    const angular = detectTechnologies(
      signals({
        domMarkers: [{ selector: '[ng-version]', matched: true, attrName: 'ng-version', attrValue: '19.0.5' }],
      }),
    );
    expect(angular.technologies.find((t) => t.id === 'angular')?.version).toBe('19.0.5');

    const svelte = detectTechnologies(
      signals({
        scriptUrls: ['https://app.dev/_app/immutable/entry/start.js'],
        htmlSample: '<div class="svelte-1abc23">Hi</div>',
      }),
    );
    expect(svelte.technologies.find((t) => t.id === 'svelte')?.confidence).toBe('high');

    const astro = detectTechnologies(
      signals({
        metaTags: [{ name: 'generator', content: 'Astro v5.1.2' }],
        domMarkers: [{ selector: 'astro-island', matched: true }],
      }),
    );
    expect(astro.technologies.find((t) => t.id === 'astro')?.version).toBe('5.1.2');
  });

  it('detects Express/Node.js, Laravel/PHP, and Rails/Ruby via explicit headers/cookies/meta', () => {
    const express = detectTechnologies(
      signals({
        headers: { 'x-powered-by': 'Express' },
      }),
    );
    expect(express.technologies.some((t) => t.id === 'express')).toBe(true);
    expect(express.technologies.some((t) => t.id === 'nodejs')).toBe(true);

    const laravel = detectTechnologies(
      signals({
        cookieNames: ['laravel_session'],
      }),
    );
    expect(laravel.technologies.some((t) => t.id === 'laravel')).toBe(true);
    expect(laravel.technologies.some((t) => t.id === 'php')).toBe(true);

    const rails = detectTechnologies(
      signals({
        metaTags: [{ name: 'csrf-param', content: 'authenticity_token' }],
      }),
    );
    expect(rails.technologies.some((t) => t.id === 'rails')).toBe(true);
    expect(rails.technologies.some((t) => t.id === 'ruby')).toBe(true);
  });

  it('detects Shopify, Webflow, Wix, Drupal, and Ghost', () => {
    expect(
      detectTechnologies(signals({ globals: { 'Shopify.shop': 'demo.myshopify.com' } })).technologies.some(
        (t) => t.id === 'shopify',
      ),
    ).toBe(true);

    expect(
      detectTechnologies(signals({ metaTags: [{ name: 'generator', content: 'Webflow' }] })).technologies.some(
        (t) => t.id === 'webflow',
      ),
    ).toBe(true);

    expect(
      detectTechnologies(signals({ headers: { 'x-wix-request-id': '12345' } })).technologies.some(
        (t) => t.id === 'wix',
      ),
    ).toBe(true);

    const drupal = detectTechnologies(
      signals({ metaTags: [{ name: 'generator', content: 'Drupal 10' }] }),
    );
    expect(drupal.technologies.find((t) => t.id === 'drupal')?.version).toBe('10');

    const ghost = detectTechnologies(
      signals({ metaTags: [{ name: 'generator', content: 'Ghost 5.98' }] }),
    );
    expect(ghost.technologies.find((t) => t.id === 'ghost')?.version).toBe('5.98');
  });

  it('detects Bootstrap, Material UI, Bulma, Analytics, Hosting, CDN, Payments, Security, Databases, and Other', () => {
    const rich = detectTechnologies(
      signals({
        cssUrls: [
          'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
          'https://fonts.googleapis.com/css2?family=Inter',
        ],
        scriptUrls: [
          'https://www.googletagmanager.com/gtm.js?id=GTM-XYZ123',
          'https://static.hotjar.com/c/hotjar-12345.js',
          'https://cdn.mxpnl.com/libs/mixpanel-2.50.0.min.js',
          'https://www.paypal.com/sdk/js?client-id=abc',
          'https://checkout.razorpay.com/v1/checkout.js',
          'https://www.google.com/recaptcha/api.js',
          'https://challenges.cloudflare.com/turnstile/v0/api.js',
          'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js',
          'https://widget.intercom.io/widget/abc',
          'https://client.crisp.chat/l.js',
          'https://js.hs-scripts.com/12345.js',
          'https://app.dev/@vite/client',
        ],
        headers: {
          'x-nf-request-id': '01JABC',
          'x-fastly-request-id': 'fastly-1',
        },
        domMarkers: [{ selector: '[class*="MuiBox-root"], [class*="MuiButton-root"]', matched: true }],
        inlineScriptSnippets: [
          'fetch("https://services.cloud.mongodb.com/api/client/v2.0/app/demo/graphql")',
        ],
      }),
    );

    const ids = new Set(rich.technologies.map((t) => t.id));
    for (const expected of [
      'bootstrap',
      'material-ui',
      'google-fonts',
      'google-tag-manager',
      'hotjar',
      'mixpanel',
      'paypal',
      'razorpay',
      'recaptcha',
      'cloudflare-turnstile',
      'firebase',
      'intercom',
      'crisp',
      'hubspot',
      'vite',
      'netlify',
      'fastly',
      'mongodb-atlas',
    ]) {
      expect(ids.has(expected), `Expected ${expected} to be detected`).toBe(true);
    }

    expect(rich.technologies.find((t) => t.id === 'bootstrap')?.version).toBe('5.3.3');
    expect(rich.technologies.find((t) => t.id === 'firebase')?.version).toBe('11.0.2');
  });
});
