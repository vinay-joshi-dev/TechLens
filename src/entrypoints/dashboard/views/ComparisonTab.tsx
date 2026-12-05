import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, MinusCircle, PlusCircle } from 'lucide-react';
import { compareScans } from '@/analysis/stackAnalysis';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { CATEGORY_META } from '@/engine/categories';
import type { ScanResult } from '@/engine/types';
import { formatTimestamp } from '@/lib/utils';

export function ComparisonTab({ history }: { history: ScanResult[] }): React.JSX.Element {
  const [leftId, setLeftId] = useState<string>(history[0]?.id ?? '');
  const [rightId, setRightId] = useState<string>(history[1]?.id ?? history[0]?.id ?? '');

  const leftScan = useMemo(
    () => history.find((h) => h.id === leftId) ?? history[0] ?? null,
    [history, leftId],
  );
  const rightScan = useMemo(
    () => history.find((h) => h.id === rightId) ?? history[1] ?? history[0] ?? null,
    [history, rightId],
  );

  const comparison = useMemo(() => {
    if (!leftScan || !rightScan) return null;
    return compareScans(leftScan, rightScan);
  }, [leftScan, rightScan]);

  if (history.length < 2) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <ArrowLeftRight className="mb-3 h-7 w-7 text-zinc-400" />
          <h2 className="text-sm font-semibold">Scan at Least Two Websites to Compare</h2>
          <p className="mt-1 max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            Visit another website and inspect it with TechLens. Once two or more scans are saved in
            history, you can compare shared frameworks, CDN choices, and version differences here.
          </p>
        </CardContent>
      </Card>
    );
  }

  const options = history.map((h) => ({
    value: h.id,
    label: `${h.domain} (${h.technologies.length} techs · ${formatTimestamp(h.scannedAt)})`,
  }));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Website Stack Comparison</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Website A
            </label>
            <Select
              value={leftScan?.id ?? ''}
              onChange={(e) => setLeftId(e.target.value)}
              options={options}
              className="w-full"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Website B
            </label>
            <Select
              value={rightScan?.id ?? ''}
              onChange={(e) => setRightId(e.target.value)}
              options={options}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {comparison && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <CardContent className="pt-4">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Stack Overlap</div>
                <div className="mt-0.5 text-2xl font-semibold">{comparison.similarityPercent}%</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {comparison.shared.length} shared technologies
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Unique to {comparison.leftDomain}
                </div>
                <div className="mt-0.5 text-2xl font-semibold">{comparison.onlyLeft.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Unique to {comparison.rightDomain}
                </div>
                <div className="mt-0.5 text-2xl font-semibold">{comparison.onlyRight.length}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Shared ({comparison.shared.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {comparison.shared.length === 0 ? (
                  <p className="text-xs text-zinc-500">No overlapping technologies.</p>
                ) : (
                  comparison.shared.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-md border border-zinc-200 px-2.5 py-2 text-xs dark:border-zinc-800"
                    >
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-[11px] text-zinc-500">
                          {CATEGORY_META[item.category].shortLabel}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 font-mono text-[10px]">
                        {item.leftVersion && <Badge variant="outline">A: {item.leftVersion}</Badge>}
                        {item.rightVersion && (
                          <Badge variant={item.versionDiffers ? 'warning' : 'outline'}>
                            B: {item.rightVersion}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-1.5 text-xs">
                  <MinusCircle className="h-3.5 w-3.5 text-blue-500" />
                  <span>Only {comparison.leftDomain} ({comparison.onlyLeft.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {comparison.onlyLeft.map((tech) => (
                  <div
                    key={tech.id}
                    className="flex items-center justify-between rounded-md border border-zinc-200 px-2.5 py-2 text-xs dark:border-zinc-800"
                  >
                    <div>
                      <div className="font-medium">{tech.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {CATEGORY_META[tech.category].shortLabel}
                      </div>
                    </div>
                    {tech.version && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        v{tech.version}
                      </Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-1.5 text-xs">
                  <PlusCircle className="h-3.5 w-3.5 text-amber-500" />
                  <span>Only {comparison.rightDomain} ({comparison.onlyRight.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {comparison.onlyRight.map((tech) => (
                  <div
                    key={tech.id}
                    className="flex items-center justify-between rounded-md border border-zinc-200 px-2.5 py-2 text-xs dark:border-zinc-800"
                  >
                    <div>
                      <div className="font-medium">{tech.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {CATEGORY_META[tech.category].shortLabel}
                      </div>
                    </div>
                    {tech.version && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        v{tech.version}
                      </Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
