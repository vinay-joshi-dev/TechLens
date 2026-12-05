import React from 'react';
import { Badge } from '@/components/ui/badge';
import type { ConfidenceLevel } from '@/engine/types';

export function ConfidenceBadge({
  level,
  score,
  showScore = false,
}: {
  level: ConfidenceLevel;
  score: number;
  showScore?: boolean;
}): React.JSX.Element {
  const variant = level === 'high' ? 'success' : level === 'medium' ? 'info' : 'warning';
  const label = level === 'high' ? 'High' : level === 'medium' ? 'Medium' : 'Low';
  return (
    <Badge
      variant={variant}
      title={`Evidence confidence: ${score}/100`}
      className="capitalize"
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          level === 'high'
            ? 'bg-emerald-500'
            : level === 'medium'
              ? 'bg-blue-500'
              : 'bg-amber-500'
        }`}
      />
      <span>{label}</span>
      {showScore && <span className="opacity-75 font-mono text-[10px]">{score}%</span>}
    </Badge>
  );
}
