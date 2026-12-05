import { collectMainWorldSignals } from '@/collectors/mainWorldProbe';
import { detectTechnologies } from '@/engine/detector';
import type { CollectedSignals, ScanResult } from '@/engine/types';
import {
  checkOptionalPermissions,
  type ActiveTabResponse,
  type ExtensionRequest,
  type PermissionStatus,
} from '@/lib/messaging';
import { extractDomain, isRestrictedUrl } from '@/lib/utils';
import { storageAdapter } from '@/storage/storage';

const DYNAMIC_SCRIPT_ID = 'techlens-auto-scan';

const SAFE_HEADER_ALLOWLIST = new Set([
  'server',
  'x-powered-by',
  'cf-ray',
  'cf-cache-status',
  'x-vercel-id',
  'x-vercel-cache',
  'x-nf-request-id',
  'x-amz-cf-id',
  'x-amz-request-id',
  'x-served-by',
  'x-fastly-request-id',
  'fastly-restarts',
  'x-akamai-transformed',
  'akamai-grn',
  'via',
  'x-generator',
  'x-drupal-cache',
  'x-shopify-stage',
  'x-wix-request-id',
  'x-firebase-hosting',
  'x-cf-pages',
  'x-runtime',
  'set-cookie',
]);

interface CachedTabHeaders {
  url: string;
  headers: Record<string, string>;
  capturedAt: number;
}

const headerCache = new Map<number, CachedTabHeaders>();
const inFlightScans = new Map<number, Promise<ActiveTabResponse>>();
let webRequestListenerAttached = false;

function sanitizeHeaders(
  rawHeaders: chrome.webRequest.HttpHeader[] | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!rawHeaders) return out;
  const setCookieNames: string[] = [];

  for (const h of rawHeaders) {
    const name = h.name.toLowerCase().trim();
    if (!SAFE_HEADER_ALLOWLIST.has(name) || !h.value) continue;

    if (name === 'set-cookie') {
      // Privacy guard: capture ONLY cookie name, never cookie values or session tokens
      const eqIdx = h.value.indexOf('=');
      const cookieName = (eqIdx === -1 ? h.value : h.value.slice(0, eqIdx)).trim();
      if (cookieName) setCookieNames.push(cookieName);
    } else {
      out[name] = h.value.trim().slice(0, 200);
    }
  }

  if (setCookieNames.length > 0) {
    out['set-cookie'] = setCookieNames.join('; ');
  }
  return out;
}

function onHeadersReceivedHandler(
  details: chrome.webRequest.WebResponseHeadersDetails,
): void {
  if (details.tabId < 0 || details.type !== 'main_frame') return;
  const headers = sanitizeHeaders(details.responseHeaders);
  headerCache.set(details.tabId, {
    url: details.url,
    headers,
    capturedAt: Date.now(),
  });
  // Bound memory cache
  if (headerCache.size > 60) {
    const oldestKey = headerCache.keys().next().value;
    if (oldestKey !== undefined) headerCache.delete(oldestKey);
  }
}

async function syncOptionalCapabilities(): Promise<PermissionStatus> {
  const perms = await checkOptionalPermissions();
  const settings = await storageAdapter.getSettings();

  if (perms.autoScanAndHeadersGranted) {
    if (!webRequestListenerAttached && chrome.webRequest?.onHeadersReceived) {
      chrome.webRequest.onHeadersReceived.addListener(
        onHeadersReceivedHandler,
        { urls: ['http://*/*', 'https://*/*'], types: ['main_frame'] },
        ['responseHeaders'],
      );
      webRequestListenerAttached = true;
    }

    try {
      const existing = await chrome.scripting.getRegisteredContentScripts({
        ids: [DYNAMIC_SCRIPT_ID],
      });
      if (settings.autoScanOnNavigation && existing.length === 0) {
        await chrome.scripting.registerContentScripts([
          {
            id: DYNAMIC_SCRIPT_ID,
            matches: ['http://*/*', 'https://*/*'],
            js: ['content-collector.js'],
            runAt: 'document_idle',
          },
        ]);
      } else if (!settings.autoScanOnNavigation && existing.length > 0) {
        await chrome.scripting.unregisterContentScripts({ ids: [DYNAMIC_SCRIPT_ID] });
      }
    } catch {
      // Ignore if permissions were revoked mid-flight
    }
  } else {
    if (webRequestListenerAttached && chrome.webRequest?.onHeadersReceived) {
      chrome.webRequest.onHeadersReceived.removeListener(onHeadersReceivedHandler);
      webRequestListenerAttached = false;
    }
  }

  return perms;
}

async function updateBadge(tabId: number, count: number | null): Promise<void> {
  try {
    if (count === null) {
      await chrome.action.setBadgeText({ tabId, text: '' });
      return;
    }
    await chrome.action.setBadgeBackgroundColor({ tabId, color: '#2563eb' });
    await chrome.action.setBadgeText({
      tabId,
      text: count > 0 ? String(count) : '',
    });
  } catch {
    // Tab may already be closed
  }
}

async function collectMainWorldForTab(tabId: number): Promise<Record<string, string | boolean>> {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      world: 'MAIN',
      func: collectMainWorldSignals,
    });
    const first = results[0]?.result;
    if (first && typeof first === 'object') {
      return first as Record<string, string | boolean>;
    }
  } catch {
    // Page may restrict main world script execution
  }
  return {};
}

async function collectDomSignalsForTab(tabId: number): Promise<CollectedSignals | null> {
  try {
    const response = (await chrome.tabs.sendMessage(tabId, {
      type: 'COLLECT_SIGNALS_NOW',
    })) as { ok?: boolean; signals?: CollectedSignals } | undefined;
    if (response?.ok && response.signals) {
      return response.signals;
    }
  } catch {
    // Content script not yet injected on this tab; inject on demand using activeTab/host permissions
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content-collector.js'],
  });

  const retry = (await chrome.tabs.sendMessage(tabId, {
    type: 'COLLECT_SIGNALS_NOW',
  })) as { ok?: boolean; signals?: CollectedSignals } | undefined;

  return retry?.ok && retry.signals ? retry.signals : null;
}

function getCachedHeadersForTab(
  tabId: number,
  targetUrl: string,
  headerCaptureActive: boolean,
): Record<string, string> {
  if (!headerCaptureActive) return {};
  const entry = headerCache.get(tabId);
  if (!entry) return {};
  const targetDomain = extractDomain(targetUrl);
  const entryDomain = extractDomain(entry.url);
  if (!targetDomain || targetDomain !== entryDomain) return {};
  return entry.headers;
}

async function finalizeAndStoreScan(
  tabId: number,
  signals: CollectedSignals,
  perms: PermissionStatus,
): Promise<ScanResult> {
  const cachedHeaders = getCachedHeadersForTab(
    tabId,
    signals.url,
    perms.autoScanAndHeadersGranted,
  );

  const enriched: CollectedSignals = {
    ...signals,
    headers: { ...cachedHeaders, ...signals.headers },
    headerCaptureActive: perms.autoScanAndHeadersGranted,
  };

  const detected = detectTechnologies(enriched);
  const scan: ScanResult = {
    id: crypto.randomUUID(),
    ...detected,
  };

  await Promise.all([
    storageAdapter.setTabScan(tabId, scan),
    storageAdapter.saveScanToHistory(scan),
    updateBadge(tabId, scan.technologies.length),
  ]);

  void chrome.runtime
    .sendMessage({
      type: 'SCAN_UPDATED',
      tabId,
      scan,
    })
    .catch(() => {
      // No UI listener currently open
    });

  return scan;
}

async function scanActiveTab(forceRescan = false): Promise<ActiveTabResponse> {
  const perms = await syncOptionalCapabilities();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || tab.id === undefined) {
    return {
      status: 'error',
      message: 'No active browser tab found.',
      permissions: perms,
    };
  }

  const tabId = tab.id;
  if (isRestrictedUrl(tab.url)) {
    await updateBadge(tabId, null);
    return {
      status: 'restricted',
      url: tab.url ?? 'chrome://',
      reason: 'Browser internal pages, blank tabs, and extension stores cannot be inspected.',
      permissions: perms,
    };
  }

  if (!forceRescan) {
    const cached = await storageAdapter.getTabScan(tabId);
    const isFresh = cached && cached.url === tab.url && Date.now() - cached.scannedAt < 30_000;
    if (isFresh && cached.headerCaptureActive === perms.autoScanAndHeadersGranted) {
      await updateBadge(tabId, cached.technologies.length);
      return { status: 'ok', scan: cached, permissions: perms };
    }
  }

  const existingFlight = inFlightScans.get(tabId);
  if (existingFlight) return existingFlight;

  const flight = (async (): Promise<ActiveTabResponse> => {
    try {
      const [domSignals, mainGlobals] = await Promise.all([
        collectDomSignalsForTab(tabId),
        collectMainWorldForTab(tabId),
      ]);

      if (!domSignals) {
        return {
          status: 'error',
          message:
            'Could not read page signals. Reload the tab or grant optional site access in Settings.',
          permissions: perms,
        };
      }

      const mergedSignals: CollectedSignals = {
        ...domSignals,
        globals: { ...domSignals.globals, ...mainGlobals },
      };

      const scan = await finalizeAndStoreScan(tabId, mergedSignals, perms);
      return { status: 'ok', scan, permissions: perms };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to scan this page.';
      return {
        status: 'error',
        message: msg.includes('Cannot access')
          ? 'Missing permission for this page. Click Refresh inside the popup or enable Auto-Scan.'
          : msg,
        permissions: perms,
      };
    } finally {
      inFlightScans.delete(tabId);
    }
  })();

  inFlightScans.set(tabId, flight);
  return flight;
}

export default defineBackground(() => {
  void syncOptionalCapabilities();

  chrome.runtime.onInstalled.addListener(() => {
    void syncOptionalCapabilities();
  });

  chrome.runtime.onStartup.addListener(() => {
    void syncOptionalCapabilities();
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    headerCache.delete(tabId);
    void storageAdapter.removeTabScan(tabId);
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.url && isRestrictedUrl(changeInfo.url)) {
      void updateBadge(tabId, null);
    } else if (changeInfo.status === 'loading' && tab.url && !isRestrictedUrl(tab.url)) {
      void updateBadge(tabId, null);
    }
  });

  chrome.runtime.onMessage.addListener(
    (
      message: ExtensionRequest,
      sender: chrome.runtime.MessageSender,
      sendResponse: (response: unknown) => void,
    ) => {
      switch (message.type) {
        case 'GET_ACTIVE_TAB_SCAN': {
          void scanActiveTab(Boolean(message.forceRescan)).then(sendResponse);
          return true;
        }
        case 'CONTENT_SIGNALS_COLLECTED': {
          const tabId = sender.tab?.id;
          if (tabId === undefined || isRestrictedUrl(message.signals.url)) {
            sendResponse({ ok: false });
            return false;
          }
          void (async () => {
            const perms = await checkOptionalPermissions();
            const cached = await storageAdapter.getTabScan(tabId);
            if (
              !message.isSpaNavigation &&
              cached &&
              cached.url === message.signals.url &&
              Date.now() - cached.scannedAt < 3_000
            ) {
              sendResponse({ ok: true, scan: cached });
              return;
            }
            const mainGlobals = await collectMainWorldForTab(tabId);
            const scan = await finalizeAndStoreScan(
              tabId,
              {
                ...message.signals,
                globals: { ...message.signals.globals, ...mainGlobals },
              },
              perms,
            );
            sendResponse({ ok: true, scan });
          })();
          return true;
        }
        case 'GET_HISTORY': {
          void storageAdapter.getHistory().then(sendResponse);
          return true;
        }
        case 'DELETE_HISTORY_ITEM': {
          void storageAdapter.deleteHistoryItem(message.scanId).then(sendResponse);
          return true;
        }
        case 'CLEAR_HISTORY': {
          void storageAdapter.clearHistory().then(() => sendResponse({ ok: true }));
          return true;
        }
        case 'GET_SETTINGS': {
          void storageAdapter.getSettings().then(sendResponse);
          return true;
        }
        case 'UPDATE_SETTINGS': {
          void storageAdapter.saveSettings(message.settings).then(async (saved) => {
            await syncOptionalCapabilities();
            sendResponse(saved);
          });
          return true;
        }
        case 'GET_PERMISSION_STATUS': {
          void checkOptionalPermissions().then(sendResponse);
          return true;
        }
        case 'SYNC_OPTIONAL_PERMISSIONS': {
          void syncOptionalCapabilities().then(sendResponse);
          return true;
        }
        default:
          return false;
      }
    },
  );
});
