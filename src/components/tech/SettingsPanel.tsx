import React from 'react';
import { Lock, Monitor, Moon, Shield, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { ExtensionSettings } from '@/engine/types';
import type { PermissionStatus } from '@/lib/messaging';

export interface SettingsPanelProps {
  settings: ExtensionSettings;
  permissions: PermissionStatus;
  onUpdateSettings: (partial: Partial<ExtensionSettings>) => Promise<void>;
  onEnablePermissions: () => Promise<boolean>;
  onClearHistory?: () => Promise<void>;
}

export function SettingsPanel({
  settings,
  permissions,
  onUpdateSettings,
  onEnablePermissions,
  onClearHistory,
}: SettingsPanelProps): React.JSX.Element {
  const themes: Array<{ id: ExtensionSettings['theme']; label: string; icon: React.ReactNode }> = [
    { id: 'system', label: 'System', icon: <Monitor className="h-3.5 w-3.5" /> },
    { id: 'light', label: 'Light', icon: <Sun className="h-3.5 w-3.5" /> },
    { id: 'dark', label: 'Dark', icon: <Moon className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium">Theme</div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Match your system preference or switch light/dark manually.
            </div>
          </div>
          <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/70 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => void onUpdateSettings({ theme: t.id })}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  settings.theme === t.id
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Permissions & Scanning</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium">
                <span>HTTP Headers & Continuous Auto-Scan</span>
                <Badge variant={permissions.autoScanAndHeadersGranted ? 'success' : 'secondary'}>
                  {permissions.autoScanAndHeadersGranted ? 'Enabled' : 'ActiveTab Only'}
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                Optional Chrome MV3 permissions enable passive HTTP response header inspection
                (Vercel, Cloudflare, Fastly, Express, PHP) and automatic badge updates across tabs.
              </p>
            </div>
            {!permissions.autoScanAndHeadersGranted && (
              <Button size="sm" onClick={() => void onEnablePermissions()}>
                Grant Access
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div>
              <div className="text-xs font-medium">Auto-scan on page & SPA navigation</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Automatically re-evaluate stack when routes change in SPAs (debounced).
              </div>
            </div>
            <Switch
              checked={settings.autoScanOnNavigation}
              onCheckedChange={(checked) => void onUpdateSettings({ autoScanOnNavigation: checked })}
              aria-label="Auto-scan on page and SPA navigation"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div>
              <div className="text-xs font-medium">Show low-confidence detections</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Display technologies with confidence scores below 45 when weak hints exist.
              </div>
            </div>
            <Switch
              checked={settings.showLowConfidence}
              onCheckedChange={(checked) => void onUpdateSettings({ showLowConfidence: checked })}
              aria-label="Show low-confidence detections"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacy & Local Storage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span>Local-Only Privacy Mode</span>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  100% of signal collection, fingerprinting, and scan history storage run locally in
                  your browser. Zero browsing data or page contents are transmitted externally.
                </p>
              </div>
            </div>
            <Switch
              checked={settings.privacyMode}
              onCheckedChange={(checked) => void onUpdateSettings({ privacyMode: checked })}
              aria-label="Privacy mode"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div>
              <div className="text-xs font-medium">Scan history retention limit</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Maximum number of recent scans saved in chrome.storage.local.
              </div>
            </div>
            <Select
              value={String(settings.maxHistoryItems)}
              onChange={(e) =>
                void onUpdateSettings({ maxHistoryItems: Number(e.target.value) })
              }
              options={[
                { value: '50', label: '50 scans' },
                { value: '100', label: '100 scans' },
                { value: '250', label: '250 scans' },
                { value: '500', label: '500 scans' },
              ]}
            />
          </div>

          {onClearHistory && (
            <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                <Shield className="h-3.5 w-3.5" />
                <span>Remove all locally saved scan records</span>
              </div>
              <Button variant="destructive" size="sm" onClick={() => void onClearHistory()}>
                Clear History
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
