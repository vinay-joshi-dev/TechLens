/**
 * Self-contained MAIN-world probe executed via `chrome.scripting.executeScript({ world: 'MAIN', func })`.
 * IMPORTANT: Must have zero external imports or outer closures so Chrome can serialize the function cleanly.
 * Never uses `eval()` or reads sensitive user data/credentials.
 */
export function collectMainWorldSignals(): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  const win = window as unknown as Record<string, unknown>;

  const safeSet = (key: string, value: unknown) => {
    if (typeof value === 'boolean') {
      if (value) out[key] = true;
      return;
    }
    if (typeof value === 'string') {
      const cleaned = value.trim().slice(0, 40);
      if (cleaned) out[key] = cleaned;
      return;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      out[key] = String(value);
      return;
    }
    if (value !== null && value !== undefined) {
      out[key] = true;
    }
  };

  const getPath = (path: string): unknown => {
    try {
      const parts = path.split('.');
      let cur: unknown = win;
      for (const part of parts) {
        if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
        cur = (cur as Record<string, unknown>)[part];
      }
      return cur;
    } catch {
      return undefined;
    }
  };

  const exactPaths = [
    'React.version',
    '__NEXT_DATA__',
    'next.version',
    'Vue.version',
    '__VUE__',
    '__NUXT__',
    '$nuxt',
    'angular.version.full',
    'ng',
    'getAllAngularRootElements',
    '__svelte',
    'Astro',
    'wp',
    'Shopify.shop',
    'Shopify.theme.name',
    'Webflow',
    'Wix',
    'wixBiSession',
    'Drupal',
    'Ghost',
    'gtag',
    'google_tag_manager',
    'dataLayer',
    'ga',
    'hj',
    '_hjSettings',
    'mixpanel',
    'posthog',
    'posthog.__loaded',
    'Stripe',
    'paypal',
    'Razorpay',
    'grecaptcha',
    'turnstile',
    'firebase.SDK_VERSION',
    'firebase',
    'supabase',
    'jQuery.fn.jquery',
    '$.fn.jquery',
    '_.VERSION',
    'axios.VERSION',
    'THREE.REVISION',
    'io',
    'Intercom',
    '$crisp',
    'HubSpotConversations',
    '__webpack_require__',
    'webpackChunk',
    '__vite_plugin_react_preamble_installed__',
  ];

  for (const p of exactPaths) {
    const val = getPath(p);
    if (val !== undefined) {
      safeSet(p, typeof val === 'function' ? true : val);
    }
  }

  // Check React DevTools hook & React fiber DOM markers (for production React builds)
  try {
    const hook = win.__REACT_DEVTOOLS_GLOBAL_HOOK__ as
      | { renderers?: Map<number, { version?: string }> }
      | undefined;
    if (hook && typeof hook === 'object') {
      out['__REACT_DEVTOOLS_GLOBAL_HOOK__'] = true;
      if (hook.renderers && typeof hook.renderers.forEach === 'function') {
        hook.renderers.forEach((renderer) => {
          if (renderer && typeof renderer.version === 'string' && !out['React.version']) {
            safeSet('React.version', renderer.version);
          }
        });
      }
    }
  } catch {
    // Ignore
  }

  // Check root element private framework markers (e.g., __reactContainer$, __vue_app__)
  try {
    const candidates = [
      document.getElementById('root'),
      document.getElementById('app'),
      document.getElementById('__next'),
      document.getElementById('__nuxt'),
      document.body?.firstElementChild ?? null,
    ];
    for (const el of candidates) {
      if (!el) continue;
      const keys = Object.keys(el);
      for (const k of keys) {
        if (k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$')) {
          out['__reactFiber'] = true;
        } else if (k === '__vue_app__') {
          out['__vue_app__'] = true;
          const appObj = (el as unknown as Record<string, { version?: string }>).__vue_app__;
          if (appObj && typeof appObj.version === 'string') {
            safeSet('Vue.version', appObj.version);
          }
        } else if (k === '__vue__') {
          out['__vue__'] = true;
        }
      }
    }
  } catch {
    // Ignore
  }

  return out;
}
