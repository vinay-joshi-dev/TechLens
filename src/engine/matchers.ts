import type { NormalizedSignals } from './normalizer';
import type { DetectionEvidence, TechnologyFingerprint } from './types';
import { sanitizeVersion, type VersionCandidate } from './version';

const REGEX_CACHE = new Map<string, RegExp>();

function getRegex(pattern: string, flags = 'i'): RegExp {
  const safeFlags = flags.includes('g') ? flags.replaceAll('g', '') : flags;
  const cacheKey = `${safeFlags}::${pattern}`;
  const cached = REGEX_CACHE.get(cacheKey);
  if (cached) return cached;
  const compiled = new RegExp(pattern, safeFlags);
  REGEX_CACHE.set(cacheKey, compiled);
  return compiled;
}

function truncateMatch(value: string, max = 90): string {
  const singleLine = value.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= max) return singleLine;
  return `${singleLine.slice(0, max - 1)}…`;
}

export interface FingerprintMatchOutput {
  evidence: DetectionEvidence[];
  versionCandidates: VersionCandidate[];
}

/** Run all deterministic signal matchers for a single technology fingerprint. */
export function matchFingerprint(
  fp: TechnologyFingerprint,
  signals: NormalizedSignals,
): FingerprintMatchOutput {
  const evidence: DetectionEvidence[] = [];
  const versionCandidates: VersionCandidate[] = [];

  const recordVersion = (
    match: RegExpMatchArray | null,
    versionGroup: number | undefined,
    weight: number,
    sourceLabel: string,
  ) => {
    if (!match || !versionGroup) return;
    const raw = match[versionGroup];
    const clean = sanitizeVersion(raw);
    if (clean) {
      versionCandidates.push({
        version: clean,
        weight,
        evidence: sourceLabel,
      });
    }
  };

  // 1. HTML patterns
  for (const rule of fp.htmlPatterns ?? []) {
    const regex = getRegex(rule.pattern, rule.flags);
    const match = signals.htmlSample.match(regex);
    if (match) {
      evidence.push({
        source: 'html',
        description: rule.description,
        matchedValue: truncateMatch(match[0]),
        weight: rule.weight,
      });
      recordVersion(match, rule.versionGroup, rule.weight, `${rule.description} (${truncateMatch(match[0], 45)})`);
    }
  }

  // 2. Script URL patterns
  for (const rule of fp.scriptPatterns ?? []) {
    const regex = getRegex(rule.pattern, rule.flags);
    for (const url of signals.scriptUrls) {
      const match = url.match(regex);
      if (match) {
        evidence.push({
          source: 'script',
          description: rule.description,
          matchedValue: truncateMatch(url),
          weight: rule.weight,
        });
        recordVersion(match, rule.versionGroup, rule.weight, `${rule.description} (${truncateMatch(url, 45)})`);
        break;
      }
    }
  }

  // 3. Inline script snippets
  for (const rule of fp.inlineScriptPatterns ?? []) {
    const regex = getRegex(rule.pattern, rule.flags);
    for (const snippet of signals.inlineScriptSnippets) {
      const match = snippet.match(regex);
      if (match) {
        evidence.push({
          source: 'script',
          description: rule.description,
          matchedValue: truncateMatch(match[0]),
          weight: rule.weight,
        });
        recordVersion(match, rule.versionGroup, rule.weight, `${rule.description} (${truncateMatch(match[0], 45)})`);
        break;
      }
    }
  }

  // 4. CSS URL patterns
  for (const rule of fp.cssPatterns ?? []) {
    const regex = getRegex(rule.pattern, rule.flags);
    for (const url of signals.cssUrls) {
      const match = url.match(regex);
      if (match) {
        evidence.push({
          source: 'css',
          description: rule.description,
          matchedValue: truncateMatch(url),
          weight: rule.weight,
        });
        recordVersion(match, rule.versionGroup, rule.weight, `${rule.description} (${truncateMatch(url, 45)})`);
        break;
      }
    }
  }

  // 5. CSS Custom Property (--var) patterns
  for (const rule of fp.cssVarPatterns ?? []) {
    const regex = getRegex(rule.pattern, rule.flags);
    const matchedVars = signals.cssVarNames.filter((name) => regex.test(name));
    if (matchedVars.length > 0) {
      evidence.push({
        source: 'css',
        description: rule.description,
        matchedValue: truncateMatch(matchedVars.slice(0, 4).join(', ')),
        weight: rule.weight,
      });
    }
  }

  // 6. Multi-family CSS utility threshold (prevents false positives on generic classes like "flex")
  if (fp.cssUtilityThreshold) {
    const { minMatchedFamilies, families, weight, description } = fp.cssUtilityThreshold;
    const matchedLabels: string[] = [];
    for (const family of families) {
      const regex = getRegex(family.pattern, '');
      if (signals.sampleClasses.some((cls) => regex.test(cls))) {
        matchedLabels.push(family.label);
      }
    }
    if (matchedLabels.length >= minMatchedFamilies) {
      evidence.push({
        source: 'css',
        description,
        matchedValue: `${matchedLabels.length} utility families (${matchedLabels.slice(0, 5).join(', ')})`,
        weight,
      });
    }
  }

  // 7. Meta tag patterns
  for (const rule of fp.metaPatterns ?? []) {
    const values = signals.metaMap.get(rule.name.toLowerCase());
    if (!values) continue;
    const regex = getRegex(rule.pattern, rule.flags);
    for (const val of values) {
      const match = val.match(regex);
      if (match) {
        evidence.push({
          source: 'meta',
          description: rule.description,
          matchedValue: `${rule.name}="${truncateMatch(val)}"`,
          weight: rule.weight,
        });
        recordVersion(match, rule.versionGroup, rule.weight, `meta[${rule.name}]="${truncateMatch(val, 40)}"`);
        break;
      }
    }
  }

  // 8. HTTP Response Header patterns
  for (const rule of fp.headerPatterns ?? []) {
    const headerVal = signals.headers[rule.name.toLowerCase()];
    if (!headerVal) continue;
    const regex = getRegex(rule.pattern, rule.flags);
    const match = headerVal.match(regex);
    if (match) {
      evidence.push({
        source: 'header',
        description: rule.description,
        matchedValue: `${rule.name}: ${truncateMatch(headerVal)}`,
        weight: rule.weight,
      });
      recordVersion(match, rule.versionGroup, rule.weight, `HTTP header ${rule.name}: ${truncateMatch(headerVal, 40)}`);
    }
  }

  // 9. Cookie name patterns (names only, never values)
  for (const rule of fp.cookiePatterns ?? []) {
    const regex = getRegex(rule.namePattern, rule.flags);
    const matchedCookie = signals.cookieNames.find((name) => regex.test(name));
    if (matchedCookie) {
      evidence.push({
        source: 'cookie',
        description: rule.description,
        matchedValue: `cookie name: ${matchedCookie}`,
        weight: rule.weight,
      });
    }
  }

  // 10. MAIN-world JS global patterns
  for (const rule of fp.globalPatterns ?? []) {
    const val = signals.globals[rule.path];
    if (val === undefined || val === false) continue;

    if (rule.valuePattern) {
      if (typeof val !== 'string') continue;
      const regex = getRegex(rule.valuePattern, rule.flags);
      const match = val.match(regex);
      if (!match) continue;
      evidence.push({
        source: 'global',
        description: rule.description,
        matchedValue: `window.${rule.path} = "${truncateMatch(val)}"`,
        weight: rule.weight,
      });
      if (rule.isVersionSource) {
        const clean = sanitizeVersion(val);
        if (clean) {
          versionCandidates.push({
            version: clean,
            weight: rule.weight + 10,
            evidence: `window.${rule.path}`,
          });
        }
      } else {
        recordVersion(match, rule.versionGroup, rule.weight, `window.${rule.path}`);
      }
    } else {
      const displayVal = typeof val === 'string' ? `window.${rule.path} ("${truncateMatch(val, 40)}")` : `window.${rule.path}`;
      evidence.push({
        source: 'global',
        description: rule.description,
        matchedValue: displayVal,
        weight: rule.weight,
      });
      if (rule.isVersionSource && typeof val === 'string') {
        const clean = sanitizeVersion(val);
        if (clean) {
          versionCandidates.push({
            version: clean,
            weight: rule.weight + 10,
            evidence: `window.${rule.path}`,
          });
        }
      }
    }
  }

  // 11. DOM marker patterns
  for (const rule of fp.domPatterns ?? []) {
    const marker = signals.domMarkers.find((m) => m.selector === rule.selector && m.matched);
    if (!marker) continue;

    if (rule.pattern) {
      const targetText = rule.attribute ? marker.attrValue ?? '' : marker.textSnippet ?? marker.attrValue ?? '';
      const regex = getRegex(rule.pattern, rule.flags);
      const match = targetText.match(regex);
      if (!match) continue;
      evidence.push({
        source: 'dom',
        description: rule.description,
        matchedValue: `${rule.selector} (${truncateMatch(targetText, 50)})`,
        weight: rule.weight,
      });
      recordVersion(match, rule.versionGroup, rule.weight, `DOM ${rule.selector}`);
    } else {
      evidence.push({
        source: 'dom',
        description: rule.description,
        matchedValue: marker.attrValue ? `${rule.selector}="${truncateMatch(marker.attrValue, 45)}"` : rule.selector,
        weight: rule.weight,
      });
    }
  }

  return { evidence, versionCandidates };
}
