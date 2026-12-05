import type { CollectedSignals, ExtensionSettings, ScanResult } from '@/engine/types';

export interface PermissionStatus {
  autoScanAndHeadersGranted: boolean;
}

export type ActiveTabResponse =
  | { status: 'ok'; scan: ScanResult; permissions: PermissionStatus }
  | { status: 'restricted'; url: string; reason: string; permissions: PermissionStatus }
  | { status: 'error'; message: string; permissions: PermissionStatus };

export type ExtensionRequest =
  | { type: 'GET_ACTIVE_TAB_SCAN'; forceRescan?: boolean }
  | { type: 'CONTENT_SIGNALS_COLLECTED'; signals: CollectedSignals; isSpaNavigation?: boolean }
  | { type: 'GET_HISTORY' }
  | { type: 'DELETE_HISTORY_ITEM'; scanId: string }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'GET_SETTINGS' }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<ExtensionSettings> }
  | { type: 'GET_PERMISSION_STATUS' }
  | { type: 'SYNC_OPTIONAL_PERMISSIONS' };

export type ExtensionEvent = {
  type: 'SCAN_UPDATED';
  tabId: number;
  scan: ScanResult;
};

export async function sendRuntimeMessage<T>(message: ExtensionRequest): Promise<T> {
  return chrome.runtime.sendMessage(message) as Promise<T>;
}

export const OPTIONAL_PERMISSIONS_REQUEST: chrome.permissions.Permissions = {
  permissions: ['webRequest'],
  origins: ['http://*/*', 'https://*/*'],
};

export async function checkOptionalPermissions(): Promise<PermissionStatus> {
  try {
    const granted = await chrome.permissions.contains(OPTIONAL_PERMISSIONS_REQUEST);
    return { autoScanAndHeadersGranted: granted };
  } catch {
    return { autoScanAndHeadersGranted: false };
  }
}

export async function requestOptionalPermissions(): Promise<PermissionStatus> {
  try {
    const granted = await chrome.permissions.request(OPTIONAL_PERMISSIONS_REQUEST);
    if (granted) {
      await sendRuntimeMessage<{ ok: boolean }>({ type: 'SYNC_OPTIONAL_PERMISSIONS' });
    }
    return { autoScanAndHeadersGranted: granted };
  } catch {
    return { autoScanAndHeadersGranted: false };
  }
}
