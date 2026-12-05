import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { computeTechnologyTrends } from '@/analysis/stackAnalysis';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CATEGORY_META } from '@/engine/categories';
import type { ScanResult } from '@/engine/types';
import { formatTimestamp } from '@/lib/utils';

export function TrendsTab({ history }: { history: ScanResult[] }): React.JSX.Element {
  const trends = useMemo(() => computeTechnologyTrends(history), [history]);

  if (history.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <TrendingUp className="mb-3 h-7 w-7 text-zinc-400" />
          <h2 className="text-sm font-semibold">No Local Scan History Yet</h2>
          <p className="mt-1 max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            As you inspect websites, TechLens computes local adoption trends and observed versions
            directly inside your browser.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            Frequently Detected Technologies ({history.length}{' '}
            {history.length === 1 ? 'scan' : 'scans'})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {trends.map((item) => (
            <div
              key={item.id}
              className="space-y-1.5 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">{item.name}</span>
                  <Badge variant="secondary">{CATEGORY_META[item.category].shortLabel}</Badge>
                  {item.versionsObserved.map((ver) => (
                    <Badge key={ver} variant="outline" className="font-mono text-[10px]">
                      v{ver}
                    </Badge>
                  ))}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {item.scanCount} scans · {item.uniqueDomains}{' '}
                  {item.uniqueDomains === 1 ? 'domain' : 'domains'} · Last seen{' '}
                  {formatTimestamp(item.lastSeenAt)}
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                  style={{ width: `${Math.max(4, item.sharePercent)}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
