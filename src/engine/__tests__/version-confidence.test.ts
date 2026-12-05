import { describe, expect, it } from 'vitest';
import { calculateConfidence } from '../confidence';
import { ALL_FINGERPRINTS, FINGERPRINT_MAP } from '../fingerprints';
import { TechnologyFingerprintSchema } from '../types';
import { sanitizeVersion, selectBestVersion } from '../version';

describe('Fingerprint Registry Integrity', () => {
  it('validates every fingerprint against the strict Zod schema with unique IDs', () => {
    const seenIds = new Set<string>();
    for (const fp of ALL_FINGERPRINTS) {
      expect(seenIds.has(fp.id)).toBe(false);
      seenIds.add(fp.id);
      const parsed = TechnologyFingerprintSchema.safeParse(fp);
      expect(parsed.success, `Invalid fingerprint: ${fp.id}`).toBe(true);
    }
  });

  it('ensures every implies target references a known fingerprint ID', () => {
    for (const fp of ALL_FINGERPRINTS) {
      for (const imp of fp.implies ?? []) {
        expect(FINGERPRINT_MAP.has(imp.id), `${fp.id} implies unknown ${imp.id}`).toBe(true);
      }
    }
  });
});

describe('Version Extraction & Sanitization', () => {
  it('accepts valid semver and numeric versions and strips leading v', () => {
    expect(sanitizeVersion('19.1.0')).toBe('19.1.0');
    expect(sanitizeVersion('v15.2.3')).toBe('15.2.3');
    expect(sanitizeVersion('3.5.1-rc.1')).toBe('3.5.1-rc.1');
    expect(sanitizeVersion('4')).toBe('4');
  });

  it('rejects build timestamps, hashes, and invalid strings', () => {
    expect(sanitizeVersion('20261205')).toBeNull();
    expect(sanitizeVersion('a8f312bc')).toBeNull();
    expect(sanitizeVersion('')).toBeNull();
    expect(sanitizeVersion(null)).toBeNull();
    expect(sanitizeVersion('999.1.0')).toBeNull();
  });

  it('selects the highest-weight version candidate cleanly', () => {
    const picked = selectBestVersion([
      { version: '15', weight: 60, evidence: 'script path' },
      { version: '15.2.1', weight: 90, evidence: 'window.next.version' },
    ]);
    expect(picked.version).toBe('15.2.1');
    expect(picked.versionEvidence).toBe('window.next.version');
  });
});

describe('Confidence Scoring', () => {
  it('scores single weak evidence as low and multi-source corroboration as high', () => {
    const weak = calculateConfidence([
      { source: 'html', description: 'hint', matchedValue: 'x', weight: 30 },
    ]);
    expect(weak.level).toBe('low');
    expect(weak.score).toBe(30);

    const corroborated = calculateConfidence([
      { source: 'script', description: 'bundle', matchedValue: '/_next/static/', weight: 55 },
      { source: 'header', description: 'header', matchedValue: 'x-powered-by: Next.js', weight: 60 },
    ]);
    expect(corroborated.level).toBe('high');
    expect(corroborated.score).toBe(100);
  });

  it('applies diminishing returns for repeated signals in the same source', () => {
    const sameSource = calculateConfidence([
      { source: 'html', description: 'a', matchedValue: 'a', weight: 35 },
      { source: 'html', description: 'b', matchedValue: 'b', weight: 35 },
      { source: 'html', description: 'c', matchedValue: 'c', weight: 35 },
    ]);
    expect(sameSource.score).toBe(Math.round(35 + 35 * 0.35 + 35 * 0.15));
    expect(sameSource.level).toBe('medium');
  });
});
