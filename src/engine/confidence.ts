import type { ConfidenceLevel, DetectionEvidence, DetectionSource } from './types';

/**
 * Compute an evidence-based confidence score (0-100) and level.
 * Uses diminishing returns within a single source so repeated weak hints do not inflate certainty,
 * and rewards corroboration across independent detection sources.
 */
export function calculateConfidence(evidence: DetectionEvidence[]): {
  score: number;
  level: ConfidenceLevel;
} {
  if (evidence.length === 0) {
    return { score: 0, level: 'low' };
  }

  const bySource = new Map<DetectionSource, number[]>();
  for (const item of evidence) {
    const list = bySource.get(item.source) ?? [];
    list.push(item.weight);
    bySource.set(item.source, list);
  }

  let total = 0;
  for (const weights of bySource.values()) {
    const sorted = [...weights].sort((a, b) => b - a);
    sorted.forEach((w, idx) => {
      // Primary match in a source contributes 100%, secondary matches diminish rapidly
      const factor = idx === 0 ? 1 : idx === 1 ? 0.35 : 0.15;
      total += w * factor;
    });
  }

  // Corroboration bonus across independent non-implication sources
  const directSources = Array.from(bySource.keys()).filter((s) => s !== 'implication');
  if (directSources.length >= 3) {
    total += 15;
  } else if (directSources.length === 2) {
    total += 10;
  }

  const score = Math.min(100, Math.round(total));
  const level: ConfidenceLevel = score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low';
  return { score, level };
}
