import { create } from 'zustand';
import type {
  DetectedTechnology,
  ExtensionSettings,
  ScanResult,
  TechnologyCategoryId,
} from '@/engine/types';
import {
  requestOptionalPermissions,
  sendRuntimeMessage,
  type ActiveTabResponse,
  type ExtensionEvent,
  type PermissionStatus,
} from '@/lib/messaging';
import { DEFAULT_SETTINGS } from '@/storage/storage';

export type SortMode = 'category' | 'alpha' | 'confidence';

export interface ExtensionState {
  tabResponse: ActiveTabResponse | null;
  activeScan: ScanResult | null;
  isScanning: boolean;
  history: ScanResult[];
  settings: ExtensionSettings;
  permissions: PermissionStatus;
  searchQuery: string;
  selectedCategory: TechnologyCategoryId | 'all';
  sortMode: SortMode;
  selectedTechnology: DetectedTechnology | null;
  initialized: boolean;

  initialize: (initialScanId?: string | null) => Promise<void>;
  refreshActiveTab: (forceRescan?: boolean) => Promise<void>;
  loadHistory: () => Promise<void>;
  deleteHistoryItem: (scanId: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  selectHistoricalScan: (scan: ScanResult) => void;
  updateSettings: (partial: Partial<ExtensionSettings>) => Promise<void>;
  enableOptionalPermissions: () => Promise<boolean>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: TechnologyCategoryId | 'all') => void;
  setSortMode: (mode: SortMode) => void;
  setSelectedTechnology: (tech: DetectedTechnology | null) => void;
}

export function applyThemeToDocument(theme: ExtensionSettings['theme']): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldDark = theme === 'dark' || (theme === 'system' && prefersDark);
  root.classList.toggle('dark', shouldDark);
}

let listenerRegistered = false;

export const useExtensionStore = create<ExtensionState>((set, get) => ({
  tabResponse: null,
  activeScan: null,
  isScanning: false,
  history: [],
  settings: DEFAULT_SETTINGS,
  permissions: { autoScanAndHeadersGranted: false },
  searchQuery: '',
  selectedCategory: 'all',
  sortMode: 'category',
  selectedTechnology: null,
  initialized: false,

  initialize: async (initialScanId = null) => {
    if (!listenerRegistered && typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
      listenerRegistered = true;
      chrome.runtime.onMessage.addListener((msg: ExtensionEvent) => {
        if (msg?.type === 'SCAN_UPDATED' && msg.scan) {
          set((state) => ({
            activeScan: state.activeScan && state.activeScan.url !== msg.scan.url ? state.activeScan : msg.scan,
            tabResponse:
              state.tabResponse?.status === 'ok'
                ? { ...state.tabResponse, scan: msg.scan }
                : state.tabResponse,
          }));
          void get().loadHistory();
        }
      });
    }

    set({ isScanning: true });
    try {
      const [settings, history, permissions] = await Promise.all([
        sendRuntimeMessage<ExtensionSettings>({ type: 'GET_SETTINGS' }),
        sendRuntimeMessage<ScanResult[]>({ type: 'GET_HISTORY' }),
        sendRuntimeMessage<PermissionStatus>({ type: 'GET_PERMISSION_STATUS' }),
      ]);

      applyThemeToDocument(settings.theme);

      let activeScan: ScanResult | null = null;
      let tabResponse: ActiveTabResponse | null = null;

      if (initialScanId) {
        const matched = history.find((item) => item.id === initialScanId) ?? null;
        if (matched) {
          activeScan = matched;
          tabResponse = { status: 'ok', scan: matched, permissions };
        }
      }

      if (!activeScan) {
        const resp = await sendRuntimeMessage<ActiveTabResponse>({
          type: 'GET_ACTIVE_TAB_SCAN',
          forceRescan: false,
        });
        tabResponse = resp;
        if (resp.status === 'ok') {
          activeScan = resp.scan;
        } else if (initialScanId === null && history[0] && resp.status === 'restricted') {
          // On dashboard opened from a restricted tab, keep restricted info in tabResponse
          // while dashboard can still browse history smoothly
          activeScan = null;
        }
      }

      const freshHistory = await sendRuntimeMessage<ScanResult[]>({ type: 'GET_HISTORY' });
      set({
        settings,
        history: freshHistory,
        permissions,
        tabResponse,
        activeScan,
        isScanning: false,
        initialized: true,
      });
    } catch (err) {
      set({
        isScanning: false,
        initialized: true,
        tabResponse: {
          status: 'error',
          message: err instanceof Error ? err.message : 'Failed to connect to background service.',
          permissions: get().permissions,
        },
      });
    }
  },

  refreshActiveTab: async (forceRescan = true) => {
    set({ isScanning: true });
    try {
      const resp = await sendRuntimeMessage<ActiveTabResponse>({
        type: 'GET_ACTIVE_TAB_SCAN',
        forceRescan,
      });
      const history = await sendRuntimeMessage<ScanResult[]>({ type: 'GET_HISTORY' });
      set({
        tabResponse: resp,
        activeScan: resp.status === 'ok' ? resp.scan : get().activeScan,
        permissions: resp.permissions,
        history,
        isScanning: false,
      });
    } catch (err) {
      set({
        isScanning: false,
        tabResponse: {
          status: 'error',
          message: err instanceof Error ? err.message : 'Scan failed.',
          permissions: get().permissions,
        },
      });
    }
  },

  loadHistory: async () => {
    const history = await sendRuntimeMessage<ScanResult[]>({ type: 'GET_HISTORY' });
    set({ history });
  },

  deleteHistoryItem: async (scanId) => {
    const history = await sendRuntimeMessage<ScanResult[]>({
      type: 'DELETE_HISTORY_ITEM',
      scanId,
    });
    set({ history });
  },

  clearHistory: async () => {
    await sendRuntimeMessage({ type: 'CLEAR_HISTORY' });
    set({ history: [] });
  },

  selectHistoricalScan: (scan) => {
    set({
      activeScan: scan,
      tabResponse: {
        status: 'ok',
        scan,
        permissions: get().permissions,
      },
      selectedCategory: 'all',
      searchQuery: '',
    });
  },

  updateSettings: async (partial) => {
    const updated = await sendRuntimeMessage<ExtensionSettings>({
      type: 'UPDATE_SETTINGS',
      settings: partial,
    });
    applyThemeToDocument(updated.theme);
    set({ settings: updated });
  },

  enableOptionalPermissions: async () => {
    const perms = await requestOptionalPermissions();
    set({ permissions: perms });
    if (perms.autoScanAndHeadersGranted) {
      await get().refreshActiveTab(true);
    }
    return perms.autoScanAndHeadersGranted;
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSortMode: (sortMode) => set({ sortMode }),
  setSelectedTechnology: (selectedTechnology) => set({ selectedTechnology }),
}));
