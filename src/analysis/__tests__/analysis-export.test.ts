import { describe, expect, it } from 'vitest';
import { createEmptyCategoryCounts } from '@/engine/categories';
import type { ScanResult } from '@/engine/types';
import { exportToCsv, exportToJson, formatScanSummary } from '@/export/exporters';
import { compareScans, computeTechnologyTrends } from '../stackAnalysis';

function makeScan(domain: string, techs: Array<{ id: string; name: string; version: string | null }>): ScanResult {
  const counts = createEmptyCategoryCounts();
  counts['frontend-framework'] = techs.length;
  return {
    id: `scan-${domain}`,
    url: `https://${domain}/`,
    domain,
    title: domain,
    scannedAt: 1700000000000,
    durationMs: 12,
    headerCaptureActive: true,
    categoryCounts: counts,
    technologies: techs.map((t) => ({
      id: t.id,
      name: t.name,
      category: 'frontend-framework',
      website: `https://${t.id}.dev`,
      description: `${t.name} description`,
      developerInsight: `${t.name} insight`,
      version: t.version,
      versionEvidence: t.version ? 'global' : null,
      confidence: 'high',
      confidenceScore: 90,
      sources: ['global'],
      evidence: [
        {
          source: 'global',
          description: 'Detected global',
          matchedValue: `window.${t.id}`,
          weight: 90,
        },
      ],
      related: [],
    })),
  };
}

describe('Stack Analysis & Exporters', () => {
  it('compares two scans and identifies shared, version-drifted, and unique technologies', () => {
    const a = makeScan('a.example.com', [
      { id: 'react', name: 'React', version: '19.1.0' },
      { id: 'nextjs', name: 'Next.js', version: '15.2.0' },
    ]);
    const b = makeScan('b.example.com', [
      { id: 'react', name: 'React', version: '18.3.1' },
      { id: 'astro', name: 'Astro', version: '5.0.0' },
    ]);

    const cmp = compareScans(a, b);
    expect(cmp.shared).toHaveLength(1);
    expect(cmp.shared[0]?.versionDiffers).toBe(true);
    expect(cmp.onlyLeft.map((t) => t.id)).toEqual(['nextjs']);
    expect(cmp.onlyRight.map((t) => t.id)).toEqual(['astro']);
    expect(cmp.similarityPercent).toBe(33);
  });

  it('computes technology frequency trends across scan history', () => {
    const h = [
      makeScan('one.dev', [{ id: 'react', name: 'React', version: '19.0.0' }]),
      makeScan('two.dev', [
        { id: 'react', name: 'React', version: '18.2.0' },
        { id: 'nextjs', name: 'Next.js', version: '15.0.0' },
      ]),
    ];
    const trends = computeTechnologyTrends(h);
    expect(trends[0]?.id).toBe('react');
    expect(trends[0]?.scanCount).toBe(2);
    expect(trends[0]?.sharePercent).toBe(100);
    expect(trends[0]?.versionsObserved).toEqual(['18.2.0', '19.0.0']);
  });

  it('exports valid JSON, RFC-4180 CSV, and readable summary text', () => {
    const scan = makeScan('app.dev', [{ id: 'react', name: 'React', version: '19.1.0' }]);
    const json = JSON.parse(exportToJson(scan)) as { scan: ScanResult; exportedBy: string };
    expect(json.exportedBy).toBe('TechLens');
    expect(json.scan.domain).toBe('app.dev');

    const csv = exportToCsv(scan);
    expect(csv.split('\r\n')).toHaveLength(2);
    expect(csv).toContain('React');
    expect(csv).toContain('19.1.0');

    const summary = formatScanSummary(scan);
    expect(summary).toContain('app.dev');
    expect(summary).toContain('React v19.1.0');
  });
});
