import React, { useEffect, useMemo } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  ExternalLink,
  Lock,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PermissionsBanner } from '@/components/tech/PermissionsBanner';
import { TechDetailDialog } from '@/components/tech/TechDetailDialog';
import { filterAndSortTechnologies, TechLensLogo } from '@/components/tech/TechIcons';
import { TechItemCard } from '@/components/tech/TechItemCard';
import { CATEGORY_META, getSortedCategories } from '@/engine/categories';
import { formatTimestamp } from '@/lib/utils';
import { useExtensionStore } from '@/state/useExtensionStore';

export default function App(): React.JSX.Element {
  const {
    tabResponse,
    activeScan,
    isScanning,
    settings,
    permissions,
    searchQuery,
    selectedCategory,
    sortMode,
    selectedTechnology,
    initialize,
    refreshActiveTab,
    enableOptionalPermissions,
    setSearchQuery,
    setSelectedCategory,
    setSortMode,
    setSelectedTechnology,
  } = useExtensionStore();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  const visibleTechnologies = useMemo(() => {
    if (!activeScan) return [];
    return filterAndSortTechnologies(activeScan.technologies, {
      searchQuery,
      selectedCategory,
      sortMode,
      showLowConfidence: settings.showLowConfidence,
    });
  }, [activeScan, searchQuery, selectedCategory, sortMode, settings.showLowConfidence]);

  const detectedIds = useMemo(
    () => new Set((activeScan?.technologies ?? []).map((t) => t.id)),
    [activeScan],
  );

  const nonZeroCategories = useMemo(() => {
    if (!activeScan) return [];
    return getSortedCategories().filter((cat) => (activeScan.categoryCounts[cat.id] ?? 0) > 0);
  }, [activeScan]);

  const openDashboard = (tab = 'overview') => {
    const params = new URLSearchParams({ tab });
    if (activeScan?.id) params.set('scanId', activeScan.id);
    const url = chrome.runtime.getURL(`/dashboard.html?${params.toString()}`);
    void chrome.tabs.create({ url });
  };

  const openOptions = () => {
    if (chrome.runtime.openOptionsPage) {
      void chrome.runtime.openOptionsPage();
    } else {
      openDashboard('settings');
    }
  };

  const cycleSortMode = () => {
    setSortMode(sortMode === 'category' ? 'alpha' : sortMode === 'alpha' ? 'confidence' : 'category');
  };

  return (
    <div className="flex h-[560px] w-[420px] flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-2.5">
          <TechLensLogo className="h-6 w-6 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-xs font-semibold tracking-tight">TechLens</h1>
              {activeScan?.headerCaptureActive && (
                <Badge variant="info" className="text-[9px] px-1 py-0">
                  Headers
                </Badge>
              )}
            </div>
            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {tabResponse?.status === 'restricted'
                ? 'Restricted browser page'
                : activeScan?.domain ?? 'Detecting active tab...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void refreshActiveTab(true)}
            disabled={isScanning || tabResponse?.status === 'restricted'}
            title="Refresh scan"
            aria-label="Refresh scan"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={openOptions}
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3.5">
        {!permissions.autoScanAndHeadersGranted && tabResponse?.status !== 'restricted' && (
          <PermissionsBanner
            compact
            onEnable={() => void enableOptionalPermissions()}
          />
        )}

        {tabResponse?.status === 'restricted' ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
            <Lock className="mb-2.5 h-6 w-6 text-zinc-400" />
            <h2 className="text-xs font-semibold">Page Inspection Restricted</h2>
            <p className="mt-1 max-w-[280px] text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              {tabResponse.reason}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => openDashboard('history')}
            >
              Browse Scan History
            </Button>
          </div>
        ) : tabResponse?.status === 'error' && !activeScan ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
            <AlertCircle className="mb-2.5 h-6 w-6 text-amber-500" />
            <h2 className="text-xs font-semibold">Unable to Inspect Tab</h2>
            <p className="mt-1 max-w-[290px] text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              {tabResponse.message}
            </p>
            <Button
              size="sm"
              className="mt-4"
              onClick={() => void refreshActiveTab(true)}
            >
              Retry Scan
            </Button>
          </div>
        ) : activeScan ? (
          <>
            {/* Summary */}
            <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Technologies Detected
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-semibold tracking-tight">
                    {activeScan.technologies.length}
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    across {nonZeroCategories.length}{' '}
                    {nonZeroCategories.length === 1 ? 'category' : 'categories'}
                  </span>
                </div>
              </div>
              <div className="text-right font-mono text-[10px] text-zinc-400">
                {activeScan.durationMs} ms
              </div>
            </div>

            {/* Category Summary Pills */}
            {nonZeroCategories.length > 0 && (
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  All ({activeScan.technologies.length})
                </button>
                {nonZeroCategories.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(active ? 'all' : cat.id)}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {CATEGORY_META[cat.id].shortLabel} ({activeScan.categoryCounts[cat.id]})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Search & Sort */}
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter technologies or evidence..."
                  className="pl-8"
                  aria-label="Filter technologies"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={cycleSortMode}
                title="Change sort order"
                className="shrink-0"
              >
                <ArrowUpDown className="h-3 w-3" />
                <span>
                  {sortMode === 'category' ? 'Category' : sortMode === 'alpha' ? 'A–Z' : 'Score'}
                </span>
              </Button>
            </div>

            {/* Technology List */}
            {visibleTechnologies.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-200 p-5 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                {activeScan.technologies.length === 0
                  ? 'No fingerprinted technologies matched on this page.'
                  : 'No technologies match your current search or filter.'}
              </div>
            ) : (
              <div className="space-y-1.5">
                {visibleTechnologies.map((tech) => (
                  <TechItemCard
                    key={tech.id}
                    tech={tech}
                    compact
                    onSelect={(item) => setSelectedTechnology(item)}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-xs text-zinc-500">
            Scanning active page...
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-between border-t border-zinc-200 px-3.5 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <span>
          {activeScan ? `Scanned ${formatTimestamp(activeScan.scannedAt)}` : 'Local analysis'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openDashboard('overview')}
            className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
          >
            <span>View Full Report</span>
            <ExternalLink className="h-3 w-3" />
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={openOptions}
            className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            Settings
          </button>
        </div>
      </footer>

      <TechDetailDialog
        tech={selectedTechnology}
        detectedIds={detectedIds}
        onClose={() => setSelectedTechnology(null)}
        onSelectRelated={(relId) => {
          const found = activeScan?.technologies.find((t) => t.id === relId) ?? null;
          if (found) setSelectedTechnology(found);
        }}
      />
    </div>
  );
}
