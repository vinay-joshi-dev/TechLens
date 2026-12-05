import React, { useEffect } from 'react';
import { SettingsPanel } from '@/components/tech/SettingsPanel';
import { TechLensLogo } from '@/components/tech/TechIcons';
import { useExtensionStore } from '@/state/useExtensionStore';

export default function App(): React.JSX.Element {
  const {
    settings,
    permissions,
    initialize,
    updateSettings,
    enableOptionalPermissions,
    clearHistory,
  } = useExtensionStore();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-2xl px-6 py-8">
        <header className="mb-6 flex items-center gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <TechLensLogo className="h-7 w-7" />
          <div>
            <h1 className="text-base font-semibold tracking-tight">TechLens Settings</h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Configure privacy, optional HTTP header permissions, scanning behavior, and local retention.
            </p>
          </div>
        </header>

        <SettingsPanel
          settings={settings}
          permissions={permissions}
          onUpdateSettings={updateSettings}
          onEnablePermissions={enableOptionalPermissions}
          onClearHistory={clearHistory}
        />
      </div>
    </div>
  );
}
