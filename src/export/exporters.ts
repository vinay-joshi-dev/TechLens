import { CATEGORY_META } from '@/engine/categories';
import type { ScanResult } from '@/engine/types';

function escapeCsvCell(raw: string): string {
  const needsQuotes = /[",\r\n]/.test(raw);
  const escaped = raw.replaceAll('"', '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

/** Serialize a scan result into formatted JSON for local download. */
export function exportToJson(scan: ScanResult): string {
  return JSON.stringify(
    {
      exportedBy: 'TechLens',
      exportedAt: new Date().toISOString(),
      scan,
    },
    null,
    2,
  );
}

/** Serialize a scan result into RFC-4180 compliant CSV. */
export function exportToCsv(scan: ScanResult): string {
  const headers = [
    'Domain',
    'URL',
    'Scanned At',
    'Technology',
    'Category',
    'Version',
    'Confidence',
    'Score',
    'Sources',
    'Evidence',
    'Website',
  ];

  const scannedIso = new Date(scan.scannedAt).toISOString();
  const rows = scan.technologies.map((tech) => {
    const evidenceText = tech.evidence.map((e) => `${e.source}: ${e.description}`).join(' | ');
    return [
      scan.domain,
      scan.url,
      scannedIso,
      tech.name,
      CATEGORY_META[tech.category].label,
      tech.version ?? '',
      tech.confidence,
      String(tech.confidenceScore),
      tech.sources.join(', '),
      evidenceText,
      tech.website,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

/** Format a concise developer summary suitable for clipboard sharing. */
export function formatScanSummary(scan: ScanResult): string {
  const lines: string[] = [
    `TechLens Stack Report — ${scan.domain}`,
    `URL: ${scan.url}`,
    `Scanned: ${new Date(scan.scannedAt).toLocaleString()}`,
    `Detected Technologies: ${scan.technologies.length}`,
    '',
  ];

  for (const tech of scan.technologies) {
    const ver = tech.version ? ` v${tech.version}` : '';
    const cat = CATEGORY_META[tech.category].shortLabel;
    lines.push(`- ${tech.name}${ver} [${cat}] (${tech.confidence} · ${tech.confidenceScore}%)`);
  }

  return lines.join('\n');
}

/** Trigger a local file download in the browser without external servers. */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
