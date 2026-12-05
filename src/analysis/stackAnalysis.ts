import type { DetectedTechnology, ScanResult, TechnologyCategoryId } from '@/engine/types';

export interface SharedTechnologyPair {
  id: string;
  name: string;
  category: TechnologyCategoryId;
  leftVersion: string | null;
  rightVersion: string | null;
  versionDiffers: boolean;
}

export interface StackComparison {
  leftDomain: string;
  rightDomain: string;
  shared: SharedTechnologyPair[];
  onlyLeft: DetectedTechnology[];
  onlyRight: DetectedTechnology[];
  similarityPercent: number;
}

/** Compare two website scans to highlight shared stack items, version drift, and differences. */
export function compareScans(left: ScanResult, right: ScanResult): StackComparison {
  const leftMap = new Map(left.technologies.map((t) => [t.id, t]));
  const rightMap = new Map(right.technologies.map((t) => [t.id, t]));

  const shared: SharedTechnologyPair[] = [];
  const onlyLeft: DetectedTechnology[] = [];
  const onlyRight: DetectedTechnology[] = [];

  for (const tech of left.technologies) {
    const match = rightMap.get(tech.id);
    if (match) {
      shared.push({
        id: tech.id,
        name: tech.name,
        category: tech.category,
        leftVersion: tech.version,
        rightVersion: match.version,
        versionDiffers: tech.version !== match.version,
      });
    } else {
      onlyLeft.push(tech);
    }
  }

  for (const tech of right.technologies) {
    if (!leftMap.has(tech.id)) {
      onlyRight.push(tech);
    }
  }

  const unionCount = shared.length + onlyLeft.length + onlyRight.length;
  const similarityPercent = unionCount === 0 ? 0 : Math.round((shared.length / unionCount) * 100);

  return {
    leftDomain: left.domain,
    rightDomain: right.domain,
    shared,
    onlyLeft,
    onlyRight,
    similarityPercent,
  };
}

export interface TechnologyTrendItem {
  id: string;
  name: string;
  category: TechnologyCategoryId;
  scanCount: number;
  uniqueDomains: number;
  sharePercent: number;
  versionsObserved: string[];
  lastSeenAt: number;
}

/** Compute local technology adoption trends across saved scan history. */
export function computeTechnologyTrends(history: ScanResult[]): TechnologyTrendItem[] {
  if (history.length === 0) return [];

  const agg = new Map<
    string,
    {
      id: string;
      name: string;
      category: TechnologyCategoryId;
      scanCount: number;
      domains: Set<string>;
      versions: Set<string>;
      lastSeenAt: number;
    }
  >();

  for (const scan of history) {
    for (const tech of scan.technologies) {
      const existing = agg.get(tech.id) ?? {
        id: tech.id,
        name: tech.name,
        category: tech.category,
        scanCount: 0,
        domains: new Set<string>(),
        versions: new Set<string>(),
        lastSeenAt: 0,
      };
      existing.scanCount += 1;
      existing.domains.add(scan.domain);
      if (tech.version) existing.versions.add(tech.version);
      if (scan.scannedAt > existing.lastSeenAt) existing.lastSeenAt = scan.scannedAt;
      agg.set(tech.id, existing);
    }
  }

  return Array.from(agg.values())
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      category: entry.category,
      scanCount: entry.scanCount,
      uniqueDomains: entry.domains.size,
      sharePercent: Math.round((entry.scanCount / history.length) * 100),
      versionsObserved: Array.from(entry.versions).sort(),
      lastSeenAt: entry.lastSeenAt,
    }))
    .sort((a, b) => {
      if (b.scanCount !== a.scanCount) return b.scanCount - a.scanCount;
      return a.name.localeCompare(b.name);
    });
}
