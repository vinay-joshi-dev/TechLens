import type { CollectedSignals, DomMarkerSignal } from '@/engine/types';
import { extractDomain } from '@/lib/utils';

const MAX_HTML_HEAD = 60_000;
const MAX_HTML_BODY = 40_000;
const MAX_SCRIPTS = 150;
const MAX_CSS_URLS = 100;
const MAX_INLINE_SCRIPTS = 40;
const MAX_INLINE_SNIPPET = 1_500;
const MAX_META_TAGS = 80;
const MAX_CSS_VARS = 150;
const MAX_SAMPLE_CLASSES = 350;

const TRACKED_SELECTORS: Array<{ selector: string; attr?: string }> = [
  { selector: '#__next' },
  { selector: '#__nuxt' },
  { selector: '#___gatsby' },
  { selector: '[data-reactroot]' },
  { selector: '[ng-version]', attr: 'ng-version' },
  { selector: '[_nghost]' },
  { selector: '[data-astro-cid]' },
  { selector: 'astro-island' },
  { selector: '[data-wf-domain]', attr: 'data-wf-domain' },
  { selector: '[data-wf-page]' },
  { selector: '#wpadminbar' },
  { selector: '[class*="wp-block-"]', attr: 'class' },
  { selector: '[data-shopify]' },
  { selector: '.g-recaptcha' },
  { selector: '.cf-turnstile' },
  { selector: '[data-sitekey]' },
  { selector: 'iframe[src*="js.stripe.com"]', attr: 'src' },
  { selector: 'iframe[src*="paypal.com"]', attr: 'src' },
  { selector: 'iframe[src*="checkout.razorpay.com"]', attr: 'src' },
  { selector: 'link[href*="fonts.googleapis.com"]', attr: 'href' },
  { selector: '#intercom-container' },
  { selector: '.crisp-client' },
  { selector: '#hubspot-messages-iframe-container' },
  { selector: '[class*="MuiBox-root"], [class*="MuiButton-root"]', attr: 'class' },
  { selector: '[data-mui-color-scheme]' },
];

const INLINE_KEYWORDS = [
  '__NEXT_DATA__',
  '__NUXT__',
  'gtag(',
  'GoogleAnalyticsObject',
  'googletagmanager',
  'fbq(',
  'hj(',
  '_hjSettings',
  'mixpanel.',
  'posthog.',
  'Stripe(',
  'Razorpay(',
  'firebase.initializeApp',
  'initializeApp(',
  'createClient(',
  'grecaptcha.',
  'turnstile.',
  'Intercom(',
  '$crisp',
  'Webflow.',
  'Shopify.',
];

function dedupeCapped(items: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= max) break;
  }
  return out;
}

function collectCssVarNames(): string[] {
  const vars = new Set<string>();
  const addVar = (name: string) => {
    if (vars.size >= MAX_CSS_VARS) return;
    if (
      name.startsWith('--tw-') ||
      name.startsWith('--bs-') ||
      name.startsWith('--wp--') ||
      name.startsWith('--mui-') ||
      name.startsWith('--bulma-') ||
      name.startsWith('--chakra-')
    ) {
      vars.add(name);
    }
  };

  try {
    const computed = window.getComputedStyle(document.documentElement);
    for (let i = 0; i < computed.length && vars.size < MAX_CSS_VARS; i++) {
      const prop = computed.item(i);
      if (prop.startsWith('--')) addVar(prop);
    }
  } catch {
    // Ignore restricted style computation
  }

  try {
    const sheets = document.styleSheets;
    for (let s = 0; s < sheets.length && s < 25 && vars.size < MAX_CSS_VARS; s++) {
      const sheet = sheets[s];
      if (!sheet) continue;
      let rules: CSSRuleList | undefined;
      try {
        rules = sheet.cssRules;
      } catch {
        continue; // Cross-origin stylesheet without CORS
      }
      if (!rules) continue;
      for (let r = 0; r < rules.length && r < 200 && vars.size < MAX_CSS_VARS; r++) {
        const rule = rules[r];
        if (!rule) continue;
        const cssText = rule.cssText;
        if (!cssText.includes('--')) continue;
        const matches = cssText.match(/--(?:tw|bs|wp--|mui|bulma|chakra)-[a-z0-9_-]+/gi);
        if (matches) {
          for (const m of matches) {
            addVar(m);
            if (vars.size >= MAX_CSS_VARS) break;
          }
        }
      }
    }
  } catch {
    // Ignore inaccessible stylesheets
  }

  return Array.from(vars);
}

function collectSampleClasses(): string[] {
  const tokens = new Set<string>();
  const elements = document.querySelectorAll('header, nav, main, section, footer, button, a, div');
  const limit = Math.min(elements.length, 120);
  for (let i = 0; i < limit && tokens.size < MAX_SAMPLE_CLASSES; i++) {
    const el = elements[i];
    if (!el || typeof el.className !== 'string') continue;
    const parts = el.className.split(/\s+/);
    for (const part of parts) {
      if (part && part.length <= 64) {
        tokens.add(part);
        if (tokens.size >= MAX_SAMPLE_CLASSES) break;
      }
    }
  }
  return Array.from(tokens);
}

function collectDomMarkers(): DomMarkerSignal[] {
  const results: DomMarkerSignal[] = [];
  for (const item of TRACKED_SELECTORS) {
    try {
      const el = document.querySelector(item.selector);
      if (!el) continue;
      const attrValue = item.attr ? el.getAttribute(item.attr) ?? undefined : undefined;
      results.push({
        selector: item.selector,
        matched: true,
        attrName: item.attr,
        attrValue: attrValue ? attrValue.slice(0, 200) : undefined,
      });
    } catch {
      // Ignore invalid selector edge cases
    }
  }
  return results;
}

function collectResourceUrls(type: 'script' | 'link' | 'css'): string[] {
  const urls: string[] = [];
  try {
    const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    for (const entry of entries) {
      if (entry.initiatorType === type && entry.name) {
        urls.push(entry.name);
      }
    }
  } catch {
    // Performance API unavailable
  }
  return urls;
}

/** Collect bounded, privacy-safe DOM/HTML/asset signals from the active page. */
export function collectDomSignals(): CollectedSignals {
  const url = window.location.href;
  const domain = extractDomain(url) ?? window.location.hostname;

  const htmlAttrs = Array.from(document.documentElement.attributes)
    .map((a) => `${a.name}="${a.value.slice(0, 120)}"`)
    .join(' ');
  const headHtml = document.head?.innerHTML.slice(0, MAX_HTML_HEAD) ?? '';
  const bodyHtml = document.body?.innerHTML.slice(0, MAX_HTML_BODY) ?? '';
  const htmlHead = `<html ${htmlAttrs}><head>${headHtml}</head>`;
  const htmlSample = `${htmlHead}<body>${bodyHtml}`;

  const domScriptUrls = Array.from(document.querySelectorAll('script[src]')).map(
    (s) => (s as HTMLScriptElement).src,
  );
  const perfScriptUrls = collectResourceUrls('script');
  const scriptUrls = dedupeCapped([...domScriptUrls, ...perfScriptUrls], MAX_SCRIPTS);

  const domCssUrls = Array.from(
    document.querySelectorAll('link[rel="stylesheet"][href], link[as="style"][href]'),
  ).map((l) => (l as HTMLLinkElement).href);
  const perfCssUrls = collectResourceUrls('link').filter((u) => /\.css(\?|$)/i.test(u));
  const cssUrls = dedupeCapped([...domCssUrls, ...perfCssUrls], MAX_CSS_URLS);

  const inlineScriptSnippets: string[] = [];
  const inlineScripts = document.querySelectorAll('script:not([src])');
  for (let i = 0; i < inlineScripts.length && inlineScriptSnippets.length < MAX_INLINE_SCRIPTS; i++) {
    const script = inlineScripts[i];
    if (!script) continue;
    const text = script.textContent ?? '';
    if (!text.trim()) continue;
    if (script.id === '__NEXT_DATA__' || script.id === '__NUXT_DATA__') {
      inlineScriptSnippets.push(`id=${script.id}:${text.slice(0, 400)}`);
      continue;
    }
    if (text.length <= MAX_INLINE_SNIPPET) {
      inlineScriptSnippets.push(text);
    } else {
      for (const kw of INLINE_KEYWORDS) {
        const idx = text.indexOf(kw);
        if (idx !== -1) {
          const start = Math.max(0, idx - 60);
          inlineScriptSnippets.push(text.slice(start, start + 360));
          break;
        }
      }
    }
  }

  const metaTags: Array<{ name: string; content: string }> = [];
  const metas = document.querySelectorAll('meta');
  for (let i = 0; i < metas.length && metaTags.length < MAX_META_TAGS; i++) {
    const meta = metas[i];
    if (!meta) continue;
    const rawName =
      meta.getAttribute('name') ??
      meta.getAttribute('property') ??
      meta.getAttribute('http-equiv') ??
      '';
    const content = meta.getAttribute('content') ?? '';
    if (rawName && content) {
      metaTags.push({
        name: rawName.toLowerCase().trim(),
        content: content.slice(0, 500),
      });
    }
  }

  const cookieNames: string[] = [];
  try {
    if (document.cookie) {
      for (const pair of document.cookie.split(';')) {
        const eqIdx = pair.indexOf('=');
        const name = (eqIdx === -1 ? pair : pair.slice(0, eqIdx)).trim();
        if (name && !cookieNames.includes(name)) {
          cookieNames.push(name);
          if (cookieNames.length >= 60) break;
        }
      }
    }
  } catch {
    // Ignore cookie access restrictions
  }

  return {
    url,
    domain,
    title: document.title.slice(0, 200),
    collectedAt: Date.now(),
    htmlHead,
    htmlSample,
    scriptUrls,
    inlineScriptSnippets,
    cssUrls,
    cssVarNames: collectCssVarNames(),
    sampleClasses: collectSampleClasses(),
    metaTags,
    headers: {},
    cookieNames,
    globals: {},
    domMarkers: collectDomMarkers(),
    headerCaptureActive: false,
  };
}
