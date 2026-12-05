import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  History,
  Layers,
  RefreshCw,
  Settings,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, type TabItem } from '@/components/ui/tabs';
import { ExportActions } from '@/components/tech/ExportActions';
import { PermissionsBanner } from '@/components/tech/PermissionsBanner';
import { TechDetailDialog } from '@/components/tech/TechDetailDialog';
import { TechLensLogo } from '@/components/tech/TechIcons';
import { useExtensionStore } from '@/state/useExtensionStore';
import { OverviewTab } from './views/OverviewTab';

const ComparisonTab = lazy(() =>
  import('./views/ComparisonTab').then((m) => ({ default: m.ComparisonTab })),
);
const TrendsTab = lazy(() =>
  import('./views/TrendsTab').then((m) => ({ default: m.TrendsTab })),
);
const HistoryTab = lazy(() =>
  import('./views/HistoryTab').then((m) => ({ default: m.HistoryTab })),
);
const SettingsPanel = lazy(() =>
  import('@/components/tech/SettingsPanel').then((m) => ({ default: m.SettingsPanel })),
);

type DashboardTab = 'overview' | 'compare' | 'trends' | 'history' | 'settings';

export default function App(): React.JSX.Element {
  const initialParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const initialTabParam = (initialParams.get('tab') as DashboardTab | null) ?? 'overview';
  const initialScanId = initialParams.get('scanId');

  const [activeTab, setActiveTab] = useState<DashboardTab>(
    ['overview', 'compare', 'trends', 'history', 'settings'].includes(initialTabParam)
      ? initialTabParam
      : 'overview',
  );

  const {
    activeScan,
    isScanning,
    history,
    settings,
    permissions,
    searchQuery,
    selectedCategory,
    sortMode,
    selectedTechnology,
    initialize,
    refreshActiveTab,
    deleteHistoryItem,
    clearHistory,
    selectHistoricalScan,
    updateSettings,
    enableOptionalPermissions,
    setSearchQuery,
    setSelectedCategory,
    setSortMode,
    setSelectedTechnology,
  } = useExtensionStore();

  useEffect(() => {
    void initialize(initialScanId);
  }, [initialize, initialScanId]);

  const tabItems: TabItem<DashboardTab>[] = [
    { id: 'overview', label: 'Overview', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'compare', label: 'Compare', icon: <ArrowLeftRight className="h-3.5 w-3.5" /> },
    { id: 'trends', label: 'Trends', icon: <TrendingUp className="h-3.5 w-3.5" /> },
    {
      id: 'history',
      label: 'History',
      count: history.length,
      icon: <History className="h-3.5 w-3.5" />,
    },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-3.5 w-3.5" /> },
  ];

  const detectedIds = useMemo(
    () => new Set((activeScan?.technologies ?? []).map((t) => t.id)),
    [activeScan],
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-3">
            <TechLensLogo className="h-7 w-7" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight">TechLens Report</h1>
                {activeScan && (
                  <Badge variant="info" className="font-mono text-[11px]">
                    {activeScan.domain}
                  </Badge>
                )}
              </div>
              <p className="max-w-md truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {activeScan ? activeScan.url : 'Website Technology Intelligence Dashboard'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeScan && <ExportActions scan={activeScan} />}
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refreshActiveTab(true)}
              disabled={isScanning}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>Rescan Tab</span>
            </Button>
          </div>
        </div>

        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 pb-2.5">
          <Tabs items={tabItems} value={activeTab} onChange={setActiveTab} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-6 py-5">
        {!permissions.autoScanAndHeadersGranted && activeTab !== 'settings' && (
          <PermissionsBanner onEnable={() => void enableOptionalPermissions()} />
        )}

        <Suspense
          fallback={
            <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Loading view...
            </div>
          }
        >
          {activeTab === 'overview' && (
            <OverviewTab
              scan={activeScan}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              sortMode={sortMode}
              showLowConfidence={settings.showLowConfidence}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onSortChange={setSortMode}
              onSelectTech={setSelectedTechnology}
              onBrowseHistory={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'compare' && <ComparisonTab history={history} />}

          {activeTab === 'trends' && <TrendsTab history={history} />}

          {activeTab === 'history' && (
            <HistoryTab
              history={history}
              onRevisit={(scan) => {
                selectHistoricalScan(scan);
                setActiveTab('overview');
              }}
              onDeleteItem={deleteHistoryItem}
              onClearAll={clearHistory}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel
              settings={settings}
              permissions={permissions}
              onUpdateSettings={updateSettings}
              onEnablePermissions={enableOptionalPermissions}
              onClearHistory={clearHistory}
            />
          )}
        </Suspense>
      </main>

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
