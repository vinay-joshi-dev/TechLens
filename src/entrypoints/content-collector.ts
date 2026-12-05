import { collectDomSignals } from '@/collectors/domCollector';
import type { CollectedSignals } from '@/engine/types';

declare global {
  interface Window {
    __techlensContentAttached?: boolean;
  }
}

export default defineUnlistedScript(() => {
  if (window.__techlensContentAttached) {
    return;
  }
  window.__techlensContentAttached = true;

  let lastUrl = window.location.href;
  let lastScanAt = 0;
  let debounceTimer: number | undefined;

  const sendSignals = (isSpaNavigation: boolean) => {
    const now = Date.now();
    if (now - lastScanAt < 2500 && !isSpaNavigation) return;
    lastScanAt = now;
    try {
      const signals = collectDomSignals();
      void chrome.runtime
        .sendMessage({
          type: 'CONTENT_SIGNALS_COLLECTED',
          signals,
          isSpaNavigation,
        })
        .catch(() => {
          // Extension context invalidated or background asleep
        });
    } catch {
      // Ignore restricted DOM edge cases
    }
  };

  const scheduleSpaCheck = () => {
    if (debounceTimer !== undefined) {
      window.clearTimeout(debounceTimer);
    }
    debounceTimer = window.setTimeout(() => {
      const currentUrl = window.location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        sendSignals(true);
      }
    }, 1200);
  };

  chrome.runtime.onMessage.addListener(
    (
      message: { type?: string },
      _sender: chrome.runtime.MessageSender,
      sendResponse: (response: { ok: boolean; signals?: CollectedSignals }) => void,
    ) => {
      if (message?.type === 'COLLECT_SIGNALS_NOW') {
        try {
          lastUrl = window.location.href;
          lastScanAt = Date.now();
          const signals = collectDomSignals();
          sendResponse({ ok: true, signals });
        } catch {
          sendResponse({ ok: false });
        }
        return true;
      }
      return false;
    },
  );

  window.addEventListener('popstate', scheduleSpaCheck, { passive: true });
  window.addEventListener('hashchange', scheduleSpaCheck, { passive: true });

  if (document.body) {
    const observer = new MutationObserver(() => {
      if (window.location.href !== lastUrl) {
        scheduleSpaCheck();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  sendSignals(false);
});
