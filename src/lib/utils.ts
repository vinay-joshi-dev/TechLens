import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind CSS classes safely without conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Extract clean hostname from a URL string, returning null for invalid URLs. */
export function extractDomain(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.hostname;
  } catch {
    return null;
  }
}

/** Check if a URL is a restricted browser or extension page that cannot be scanned. */
export function isRestrictedUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl) return true;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return true;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'chromewebstore.google.com' ||
      host === 'chrome.google.com' ||
      host === 'microsoftedge.microsoft.com' ||
      host === 'addons.mozilla.org'
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

/** Format an ISO or epoch timestamp into a concise human-readable time string. */
export function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  const diffMs = Date.now() - ts;
  if (diffMs < 60_000) return 'Just now';
  if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)}m ago`;
  if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)}h ago`;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
