import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Layers, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { filterAndSortTechnologies } from '@/components/tech/TechIcons';
import { TechItemCard } from '@/components/tech/TechItemCard';
import { CATEGORY_META, getSortedCategories } from '@/engine/categories';
import type { DetectedTechnology, ScanResult, TechnologyCategoryId } from '@/engine/types';
import { formatTimestamp } from '@/lib/utils';
import type { SortMode } from '@/state/useExtensionStore';

export interface OverviewTabProps {
  scan: ScanResult | null;
  searchQuery: string;
  selectedCategory: TechnologyCategoryId | 'all';
  sortMode: SortMode;
  showLowConfidence: boolean;
  onSearchChange: (q: string) => void;
  onCategoryChange: (c: TechnologyCategoryId | 'all') => void;
  onSortChange: (m: SortMode) => void;
  onSelectTech: (tech: DetectedTechnology) => void;
  onBrowseHistory: () => void;
}

export function OverviewTab({
  scan,
  searchQuery,
  selectedCategory,
  sortMode,
  showLowConfidence,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onSelectTech,
  onBrowseHistory,
}: OverviewTabProps): React.JSX.Element {
  const [groupByCategory, setGroupByCategory] = useState(true);

  const visible = useMemo(() => {
    if (!scan) return [];
    return filterAndSortTechnologies(scan.technologies, {
      searchQuery,
      selectedCategory,
      sortMode,
      showLowConfidence,
    });
  }, [scan, searchQuery, selectedCategory, sortMode, showLowConfidence]);

  const grouped = useMemo(() => {
    const map = new Map<TechnologyCategoryId, DetectedTechnology[]>();
    for (const tech of visible) {
      const arr = map.get(tech.category) ?? [];
      arr.push(tech);
      map.set(tech.category, arr);
    }
    return getSortedCategories()
      .filter((c) => map.has(c.id))
      .map((c) => ({ meta: c, items: map.get(c.id) ?? [] }));
  }, [visible]);

  if (!scan) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Layers className="mb-3 h-7 w-7 text-zinc-400" />
          <h2 className="text-sm font-semibold">No Active Website Scan Loaded</h2>
          <p className="mt-1 max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            Visit a website and open the TechLens popup to inspect its stack, or revisit a saved
            scan from your local history.
          </p>
          <Button variant="outline" className="mt-4" onClick={onBrowseHistory}>
            Open Scan History
          </Button>
        </CardContent>
      </Card>
    );
  }

  const activeCategories = getSortedCategories().filter(
    (cat) => (scan.categoryCounts[cat.id] ?? 0) > 0,
  );
  const versionedCount = scan.technologies.filter((t) => t.version !== null).length;
  const highConfidenceCount = scan.technologies.filter((t) => t.confidence === 'high').length;

  return (
    <div className="space-y-4">
      {/* Overview Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Technologies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight">{scan.technologies.length}</div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {activeCategories.length} categories
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              High Confidence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight">{highConfidenceCount}</div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Strong multi/direct proof
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Verified Versions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight">{versionedCount}</div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Publicly exposed releases
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Scan Telemetry
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight">{scan.durationMs}ms</div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {formatTimestamp(scan.scannedAt)} ·{' '}
              {scan.headerCaptureActive ? 'Headers + DOM' : 'DOM + Globals'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Filter Strip */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-1.5 pt-4">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
              selectedCategory === 'all'
                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            All ({scan.technologies.length})
          </button>
          {activeCategories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(active ? 'all' : cat.id)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {cat.label} ({scan.categoryCounts[cat.id]})
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Search & Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search detected technologies, versions, or evidence..."
            className="pl-8"
          />
        </div>
        <Button
          variant="outline"
          size="default"
          onClick={() =>
            onSortChange(
              sortMode === 'category' ? 'alpha' : sortMode === 'alpha' ? 'confidence' : 'category',
            )
          }
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span>
            Sort:{' '}
            {sortMode === 'category' ? 'Category' : sortMode === 'alpha' ? 'A–Z' : 'Confidence'}
          </span>
        </Button>
        <Button
          variant={groupByCategory ? 'secondary' : 'outline'}
          size="default"
          onClick={() => setGroupByCategory((v) => !v)}
        >
          {groupByCategory ? 'Grouped by Category' : 'Flat List'}
        </Button>
      </div>

      {/* Results */}
      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
            No technologies match your current search or category filter.
          </CardContent>
        </Card>
      ) : groupByCategory && sortMode === 'category' ? (
        <div className="space-y-4">
          {grouped.map(({ meta, items }) => (
            <section key={meta.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {CATEGORY_META[meta.id].label}
                </h3>
                <Badge variant="secondary">{items.length}</Badge>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {items.map((tech) => (
                  <TechItemCard key={tech.id} tech={tech} onSelect={onSelectTech} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {visible.map((tech) => (
            <TechItemCard key={tech.id} tech={tech} onSelect={onSelectTech} />
          ))}
        </div>
      )}
    </div>
  );
}
