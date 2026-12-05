import React from 'react';
import { ExternalLink, Lightbulb, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { CATEGORY_META } from '@/engine/categories';
import { FINGERPRINT_MAP } from '@/engine/fingerprints';
import type { DetectedTechnology } from '@/engine/types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { CategoryIcon } from './TechIcons';

export interface TechDetailDialogProps {
  tech: DetectedTechnology | null;
  detectedIds: Set<string>;
  onClose: () => void;
  onSelectRelated?: (techId: string) => void;
}

export function TechDetailDialog({
  tech,
  detectedIds,
  onClose,
  onSelectRelated,
}: TechDetailDialogProps): React.JSX.Element {
  return (
    <Dialog
      open={tech !== null}
      onClose={onClose}
      title={tech?.name}
      subtitle={tech ? CATEGORY_META[tech.category].label : undefined}
    >
      {tech && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                <CategoryIcon category={tech.category} className="h-4 w-4" />
              </span>
              <div>
                <div className="font-medium text-zinc-900 dark:text-zinc-100">
                  {tech.version ? `Version ${tech.version}` : 'Version not publicly exposed'}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {tech.versionEvidence
                    ? `Verified via ${tech.versionEvidence}`
                    : 'No reliable version string found in public signals'}
                </div>
              </div>
            </div>
            <ConfidenceBadge level={tech.confidence} score={tech.confidenceScore} showScore />
          </div>

          <div>
            <h4 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Overview
            </h4>
            <p className="leading-relaxed text-zinc-700 dark:text-zinc-300">{tech.description}</p>
          </div>

          <div className="rounded-lg border border-blue-200/70 bg-blue-50/50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-blue-800 dark:text-blue-300">
              <Lightbulb className="h-3.5 w-3.5" />
              <span>Developer Insight</span>
            </div>
            <p className="leading-relaxed text-blue-900/90 dark:text-blue-200/90">
              {tech.developerInsight}
            </p>
          </div>

          <div>
            <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Detection Evidence ({tech.evidence.length})
            </h4>
            <div className="space-y-2">
              {tech.evidence.map((ev, idx) => (
                <div
                  key={`${ev.source}-${idx}`}
                  className="rounded-md border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                      {ev.source}
                    </Badge>
                    <span className="font-mono text-[10px] text-zinc-400">
                      signal weight {ev.weight}
                    </span>
                  </div>
                  <p className="mt-1.5 text-zinc-800 dark:text-zinc-200">{ev.description}</p>
                  <div className="mt-1 rounded bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-600 break-all dark:bg-zinc-950 dark:text-zinc-400">
                    {ev.matchedValue}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {tech.related.length > 0 && (
            <div>
              <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Related Technologies
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {tech.related.map((relId) => {
                  const fp = FINGERPRINT_MAP.get(relId);
                  const isDetected = detectedIds.has(relId);
                  const label = fp?.name ?? relId;
                  return isDetected && onSelectRelated ? (
                    <button
                      key={relId}
                      type="button"
                      onClick={() => onSelectRelated(relId)}
                      className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300 cursor-pointer"
                    >
                      <span>{label}</span>
                      <span className="text-[10px] opacity-75">· detected</span>
                    </button>
                  ) : (
                    <Badge key={relId} variant="outline">
                      {label}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              <ShieldAlert className="h-3.5 w-3.5" />
              Verified locally from public page signals
            </span>
            <a
              href={tech.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              <span>Official Website</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}
    </Dialog>
  );
}
