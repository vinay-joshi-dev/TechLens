import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PermissionsBanner({
  onEnable,
  compact = false,
}: {
  onEnable: () => void;
  compact?: boolean;
}): React.JSX.Element {
  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-lg border border-blue-200/80 bg-blue-50/70 px-3 py-2 text-[11px] text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200 ${
        compact ? '' : 'px-4 py-2.5'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
        <span className="truncate">
          {compact
            ? 'HTTP headers & background auto-scan disabled'
            : 'Enable optional permissions to analyze HTTP response headers (Vercel, Cloudflare, Express, PHP) & auto-scan on navigation.'}
        </span>
      </div>
      <Button size="sm" variant="default" onClick={onEnable} className="shrink-0">
        Enable
      </Button>
    </div>
  );
}
