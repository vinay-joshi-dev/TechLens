import React, { useMemo, useState } from 'react';
import { History, Search, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { ScanResult } from '@/engine/types';
import { formatTimestamp } from '@/lib/utils';

export interface HistoryTabProps {
  history: ScanResult[];
  onRevisit: (scan: ScanResult) => void;
  onDeleteItem: (scanId: string) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export function HistoryTab({
  history,
  onRevisit,
  onDeleteItem,
  onClearAll,
}: HistoryTabProps): React.JSX.Element {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.domain.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.technologies.some((t) => t.name.toLowerCase().includes(q)),
    );
  }, [history, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scan history by domain, URL, or detected technology..."
            className="pl-8"
          />
        </div>
        {history.length > 0 && (
          <Button variant="outline" size="default" onClick={() => void onClearAll()}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <History className="mb-3 h-7 w-7 text-zinc-400" />
            <h2 className="text-sm font-semibold">
              {history.length === 0 ? 'No Scan History Saved' : 'No Matching Scans'}
            </h2>
            <p className="mt-1 max-w-md text-xs text-zinc-500 dark:text-zinc-400">
              {history.length === 0
                ? 'Websites you inspect with TechLens are stored locally in chrome.storage.local.'
                : 'Try adjusting your search term.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((scan) => (
            <Card key={scan.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold">{scan.domain}</span>
                    <Badge variant="info">{scan.technologies.length} detected</Badge>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {formatTimestamp(scan.scannedAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                    {scan.url}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {scan.technologies.slice(0, 7).map((t) => (
                      <Badge key={t.id} variant="secondary">
                        {t.name}
                        {t.version ? ` ${t.version}` : ''}
                      </Badge>
                    ))}
                    {scan.technologies.length > 7 && (
                      <Badge variant="outline">+{scan.technologies.length - 7} more</Badge>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button size="sm" variant="default" onClick={() => onRevisit(scan)}>
                    Open Report
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => void onDeleteItem(scan.id)}
                    aria-label={`Delete scan for ${scan.domain}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-zinc-400 hover:text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
