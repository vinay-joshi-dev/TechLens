const VALID_VERSION_REGEX = /^\d+(?:\.\d+){0,3}(?:-(?:alpha|beta|rc|next|canary|dev)[.\d-]*)?$/i;

export interface VersionCandidate {
  version: string;
  weight: number;
  evidence: string;
}

/**
 * Validate and sanitize a captured version string.
 * Rejects timestamps, hashes, or non-version noise so we never display fabricated versions.
 */
export function sanitizeVersion(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^v/i, '');
  if (!cleaned || cleaned.length > 24) return null;
  if (!VALID_VERSION_REGEX.test(cleaned)) return null;

  // Reject bare 8-digit build timestamps like 20261205
  if (/^\d{6,}$/.test(cleaned)) return null;

  const majorStr = cleaned.split('.')[0];
  const major = Number(majorStr);
  if (!Number.isFinite(major) || major > 500) return null;

  return cleaned;
}

/** Pick the highest-weight verified version candidate, breaking ties by specificity (more segments). */
export function selectBestVersion(candidates: VersionCandidate[]): {
  version: string | null;
  versionEvidence: string | null;
} {
  if (candidates.length === 0) {
    return { version: null, versionEvidence: null };
  }

  const sorted = [...candidates].sort((a, b) => {
    if (b.weight !== a.weight) return b.weight - a.weight;
    const segDiff = b.version.split('.').length - a.version.split('.').length;
    if (segDiff !== 0) return segDiff;
    return b.version.length - a.version.length;
  });

  const best = sorted[0];
  if (!best) return { version: null, versionEvidence: null };
  return {
    version: best.version,
    versionEvidence: best.evidence,
  };
}
