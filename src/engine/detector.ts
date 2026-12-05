import { CATEGORY_META, createEmptyCategoryCounts } from './categories';
import { calculateConfidence } from './confidence';
import { ALL_FINGERPRINTS, FINGERPRINT_MAP } from './fingerprints';
import { matchFingerprint } from './matchers';
import { normalizeSignals } from './normalizer';
import type {
  CollectedSignals,
  DetectedTechnology,
  DetectionEvidence,
  DetectionSource,
  ScanResult,
  TechnologyFingerprint,
} from './types';
import { selectBestVersion, type VersionCandidate } from './version';

interface MutableDetection {
  fingerprint: TechnologyFingerprint;
  evidence: DetectionEvidence[];
  versionCandidates: VersionCandidate[];
}

function dedupeEvidence(items: DetectionEvidence[]): DetectionEvidence[] {
  const seen = new Set<string>();
  const out: DetectionEvidence[] = [];
  for (const item of items) {
    const key = `${item.source}::${item.description}::${item.matchedValue}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/**
 * Core detection pipeline:
 * 1. Normalize collected page signals
 * 2. Match modular fingerprints across HTML, scripts, CSS, meta, headers, cookies, globals, and DOM
 * 3. Calculate evidence-based confidence & filter below threshold
 * 4. Apply strictly deterministic architectural implications (e.g., Next.js -> React, Laravel -> PHP)
 * 5. Extract verified versions only when reliable evidence exists
 * 6. Deduplicate, sort, and return structured ScanResult payload
 */
export function detectTechnologies(
  signals: CollectedSignals,
  fingerprints: TechnologyFingerprint[] = ALL_FINGERPRINTS,
): Omit<ScanResult, 'id'> {
  const startedAt = performance.now();
  const normalized = normalizeSignals(signals);
  const fpLookup =
    fingerprints === ALL_FINGERPRINTS
      ? FINGERPRINT_MAP
      : new Map(fingerprints.map((fp) => [fp.id, fp]));

  const matchedMap = new Map<string, MutableDetection>();

  // Step 1-3: Direct fingerprint matching
  for (const fp of fingerprints) {
    const { evidence, versionCandidates } = matchFingerprint(fp, normalized);
    if (evidence.length === 0) continue;

    const deduped = dedupeEvidence(evidence);
    const { score } = calculateConfidence(deduped);
    const minScore = fp.minConfidenceScore ?? 45;
    if (score < minScore) continue;

    matchedMap.set(fp.id, {
      fingerprint: fp,
      evidence: deduped,
      versionCandidates,
    });
  }

  // Step 4: Strictly deterministic architectural implications
  // Snapshot direct IDs first so implication chaining stays predictable (max 2 passes)
  for (let pass = 0; pass < 2; pass++) {
    const currentEntries = Array.from(matchedMap.values());
    for (const entry of currentEntries) {
      for (const imp of entry.fingerprint.implies ?? []) {
        const targetFp = fpLookup.get(imp.id);
        if (!targetFp) continue;

        const impEvidence: DetectionEvidence = {
          source: 'implication',
          description: imp.reason,
          matchedValue: `Implied by ${entry.fingerprint.name}`,
          weight: imp.weight,
        };

        const existing = matchedMap.get(targetFp.id);
        if (existing) {
          existing.evidence = dedupeEvidence([...existing.evidence, impEvidence]);
        } else {
          matchedMap.set(targetFp.id, {
            fingerprint: targetFp,
            evidence: [impEvidence],
            versionCandidates: [],
          });
        }
      }
    }
  }

  // Step 5-6: Score, extract verified versions, and assemble DetectedTechnology objects
  const technologies: DetectedTechnology[] = [];
  const categoryCounts = createEmptyCategoryCounts();

  for (const { fingerprint, evidence, versionCandidates } of matchedMap.values()) {
    const { score, level } = calculateConfidence(evidence);
    const minScore = fingerprint.minConfidenceScore ?? 45;
    if (score < minScore) continue;

    const { version, versionEvidence } = selectBestVersion(versionCandidates);
    const sources = Array.from(new Set<DetectionSource>(evidence.map((e) => e.source)));

    technologies.push({
      id: fingerprint.id,
      name: fingerprint.name,
      category: fingerprint.category,
      website: fingerprint.website,
      description: fingerprint.description,
      developerInsight: fingerprint.developerInsight,
      version,
      versionEvidence,
      confidence: level,
      confidenceScore: score,
      sources,
      evidence: [...evidence].sort((a, b) => b.weight - a.weight),
      related: fingerprint.related ?? [],
    });

    categoryCounts[fingerprint.category] += 1;
  }

  technologies.sort((a, b) => {
    const catOrderDiff = CATEGORY_META[a.category].order - CATEGORY_META[b.category].order;
    if (catOrderDiff !== 0) return catOrderDiff;
    if (b.confidenceScore !== a.confidenceScore) return b.confidenceScore - a.confidenceScore;
    return a.name.localeCompare(b.name);
  });

  const durationMs = Math.max(1, Math.round(performance.now() - startedAt));

  return {
    url: signals.url,
    domain: signals.domain,
    title: signals.title,
    scannedAt: signals.collectedAt || Date.now(),
    durationMs,
    headerCaptureActive: signals.headerCaptureActive,
    technologies,
    categoryCounts,
  };
}
