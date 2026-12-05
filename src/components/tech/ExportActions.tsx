import React, { useState } from 'react';
import { Check, Copy, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ScanResult } from '@/engine/types';
import {
  downloadTextFile,
  exportToCsv,
  exportToJson,
  formatScanSummary,
} from '@/export/exporters';

export function ExportActions({ scan }: { scan: ScanResult }): React.JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatScanSummary(scan));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-focused context
    }
  };

  const safeDomain = scan.domain.replace(/[^a-z0-9.-]/gi, '_');

  const handleDownloadJson = () => {
    downloadTextFile(
      `techlens-${safeDomain}.json`,
      exportToJson(scan),
      'application/json;charset=utf-8',
    );
  };

  const handleDownloadCsv = () => {
    downloadTextFile(
      `techlens-${safeDomain}.csv`,
      exportToCsv(scan),
      'text/csv;charset=utf-8',
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button variant="outline" size="sm" onClick={() => void handleCopy()}>
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? 'Copied' : 'Copy Summary'}</span>
      </Button>
      <Button variant="outline" size="sm" onClick={handleDownloadJson}>
        <FileJson className="h-3.5 w-3.5" />
        <span>JSON</span>
        <Download className="h-3 w-3 opacity-60" />
      </Button>
      <Button variant="outline" size="sm" onClick={handleDownloadCsv}>
        <FileSpreadsheet className="h-3.5 w-3.5" />
        <span>CSV</span>
        <Download className="h-3 w-3 opacity-60" />
      </Button>
    </div>
  );
}
