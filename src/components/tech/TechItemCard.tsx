import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_META } from '@/engine/categories';
import type { DetectedTechnology } from '@/engine/types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { CategoryIcon } from './TechIcons';

export interface TechItemCardProps {
  tech: DetectedTechnology;
  onSelect: (tech: DetectedTechnology) => void;
  compact?: boolean;
}

export function TechItemCard({
  tech,
  onSelect,
  compact = false,
}: TechItemCardProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-zinc-200 bg-white transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
        >
          <span className="text-zinc-400 dark:text-zinc-500">
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-300">
            <CategoryIcon category={tech.category} className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {tech.name}
              </span>
              {tech.version && (
                <Badge variant="outline" className="font-mono text-[10px]">
                  v{tech.version}
                </Badge>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span>{CATEGORY_META[tech.category].shortLabel}</span>
              <span>·</span>
              <span className="truncate">
                {tech.evidence.length} {tech.evidence.length === 1 ? 'signal' : 'signals'} (
                {tech.sources.join(', ')})
              </span>
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <ConfidenceBadge
            level={tech.confidence}
            score={tech.confidenceScore}
            showScore={!compact}
          />
          <button
            type="button"
            onClick={() => onSelect(tech)}
            title={`View details for ${tech.name}`}
            aria-label={`View details for ${tech.name}`}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-zinc-100 bg-zinc-50/70 px-3 py-2 dark:border-zinc-800/80 dark:bg-zinc-950/40">
          <div className="space-y-1.5">
            {tech.evidence.map((ev, idx) => (
              <div
                key={`${ev.source}-${idx}`}
                className="flex items-start justify-between gap-2 text-[11px]"
              >
                <div className="min-w-0 flex-1">
                  <span className="mr-1.5 inline-block rounded bg-zinc-200/80 px-1 py-0.5 font-mono text-[10px] uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {ev.source}
                  </span>
                  <span className="text-zinc-700 dark:text-zinc-300">{ev.description}</span>
                  <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {ev.matchedValue}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => onSelect(tech)}
              className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              Inspect full technology details →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
