import {
  ExtensionSettingsSchema,
  ScanResultSchema,
  type ExtensionSettings,
  type ScanResult,
} from '@/engine/types';
import { z } from 'zod';

const STORAGE_KEYS = {
  HISTORY: 'techlens_scan_history_v1',
  SETTINGS: 'techlens_settings_v1',
  TAB_SCANS: 'techlens_tab_scans_v1',
} as const;

export const DEFAULT_SETTINGS: ExtensionSettings = ExtensionSettingsSchema.parse({});

/**
 * Storage abstraction ready to be extended with a remote sync adapter
 * (e.g., Node.js + Fastify + PostgreSQL + Drizzle ORM + Redis + Supabase Auth).
 */
export interface StorageAdapter {
  getHistory(): Promise<ScanResult[]>;
  saveScanToHistory(scan: ScanResult): Promise<ScanResult[]>;
  deleteHistoryItem(scanId: string): Promise<ScanResult[]>;
  clearHistory(): Promise<void>;
  getSettings(): Promise<ExtensionSettings>;
  saveSettings(partial: Partial<ExtensionSettings>): Promise<ExtensionSettings>;
  getTabScan(tabId: number): Promise<ScanResult | null>;
  setTabScan(tabId: number, scan: ScanResult): Promise<void>;
  removeTabScan(tabId: number): Promise<void>;
}

const HistoryArraySchema = z.array(ScanResultSchema);
const TabScanMapSchema = z.record(z.string(), ScanResultSchema);

export class ChromeStorageAdapter implements StorageAdapter {
  async getHistory(): Promise<ScanResult[]> {
    const raw = await chrome.storage.local.get(STORAGE_KEYS.HISTORY);
    const parsed = HistoryArraySchema.safeParse(raw[STORAGE_KEYS.HISTORY]);
    return parsed.success ? parsed.data : [];
  }

  async saveScanToHistory(scan: ScanResult): Promise<ScanResult[]> {
    const [history, settings] = await Promise.all([this.getHistory(), this.getSettings()]);
    // Deduplicate recent identical URL scans within 15 seconds unless count/version changed
    const filtered = history.filter((item) => {
      if (item.id === scan.id) return false;
      const sameUrl = item.url === scan.url;
      const withinWindow = Math.abs(scan.scannedAt - item.scannedAt) < 15_000;
      return !(sameUrl && withinWindow);
    });
    const next = [scan, ...filtered].slice(0, settings.maxHistoryItems);
    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: next });
    return next;
  }

  async deleteHistoryItem(scanId: string): Promise<ScanResult[]> {
    const history = await this.getHistory();
    const next = history.filter((item) => item.id !== scanId);
    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: next });
    return next;
  }

  async clearHistory(): Promise<void> {
    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: [] });
  }

  async getSettings(): Promise<ExtensionSettings> {
    const raw = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
    const parsed = ExtensionSettingsSchema.safeParse(raw[STORAGE_KEYS.SETTINGS]);
    return parsed.success ? parsed.data : DEFAULT_SETTINGS;
  }

  async saveSettings(partial: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
    const current = await this.getSettings();
    const merged = ExtensionSettingsSchema.parse({ ...current, ...partial });
    await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: merged });
    return merged;
  }

  private async getTabScanMap(): Promise<Record<string, ScanResult>> {
    const area = chrome.storage.session ?? chrome.storage.local;
    const raw = await area.get(STORAGE_KEYS.TAB_SCANS);
    const parsed = TabScanMapSchema.safeParse(raw[STORAGE_KEYS.TAB_SCANS]);
    return parsed.success ? parsed.data : {};
  }

  async getTabScan(tabId: number): Promise<ScanResult | null> {
    const map = await this.getTabScanMap();
    return map[String(tabId)] ?? null;
  }

  async setTabScan(tabId: number, scan: ScanResult): Promise<void> {
    const area = chrome.storage.session ?? chrome.storage.local;
    const map = await this.getTabScanMap();
    map[String(tabId)] = scan;
    // Cap cached active tabs to 30 entries to keep session storage tiny
    const entries = Object.entries(map)
      .sort((a, b) => b[1].scannedAt - a[1].scannedAt)
      .slice(0, 30);
    await area.set({ [STORAGE_KEYS.TAB_SCANS]: Object.fromEntries(entries) });
  }

  async removeTabScan(tabId: number): Promise<void> {
    const area = chrome.storage.session ?? chrome.storage.local;
    const map = await this.getTabScanMap();
    delete map[String(tabId)];
    await area.set({ [STORAGE_KEYS.TAB_SCANS]: map });
  }
}

export const storageAdapter: StorageAdapter = new ChromeStorageAdapter();
