import type { CollectedSignals } from './types';

export interface NormalizedSignals {
  url: string;
  domain: string;
  title: string;
  htmlHead: string;
  htmlSample: string;
  scriptUrls: string[];
  inlineScriptSnippets: string[];
  cssUrls: string[];
  cssVarNames: string[];
  sampleClasses: string[];
  metaMap: Map<string, string[]>;
  headers: Record<string, string>;
  cookieNames: string[];
  globals: Record<string, string | boolean>;
  domMarkers: CollectedSignals['domMarkers'];
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

/** Normalize collected browser/HTTP signals for deterministic, fast matching. */
export function normalizeSignals(signals: CollectedSignals): NormalizedSignals {
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(signals.headers)) {
    const k = key.toLowerCase().trim();
    if (!k || !value) continue;
    headers[k] = value.trim();
  }

  const metaMap = new Map<string, string[]>();
  for (const meta of signals.metaTags) {
    const key = meta.name.toLowerCase().trim();
    const val = meta.content.trim();
    if (!key || !val) continue;
    const existing = metaMap.get(key) ?? [];
    existing.push(val);
    metaMap.set(key, existing);
  }

  return {
    url: signals.url,
    domain: signals.domain.toLowerCase().trim(),
    title: signals.title.trim(),
    htmlHead: signals.htmlHead,
    htmlSample: signals.htmlSample,
    scriptUrls: dedupeStrings(signals.scriptUrls),
    inlineScriptSnippets: signals.inlineScriptSnippets,
    cssUrls: dedupeStrings(signals.cssUrls),
    cssVarNames: dedupeStrings(signals.cssVarNames),
    sampleClasses: dedupeStrings(signals.sampleClasses),
    metaMap,
    headers,
    cookieNames: dedupeStrings(signals.cookieNames),
    globals: signals.globals,
    domMarkers: signals.domMarkers,
  };
}
