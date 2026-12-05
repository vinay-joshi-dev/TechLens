import React from 'react';
import {
  Activity,
  BarChart3,
  Boxes,
  Code2,
  Cpu,
  CreditCard,
  Database,
  FileCode2,
  Globe,
  Layers,
  Palette,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORY_META } from '@/engine/categories';
import type { DetectedTechnology, TechnologyCategoryId } from '@/engine/types';
import type { SortMode } from '@/state/useExtensionStore';

export function TechLensLogo({ className = 'h-5 w-5' }: { className?: string }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" className="fill-blue-600 dark:fill-blue-500" />
      <circle cx="11.5" cy="12" r="4.5" stroke="white" strokeWidth="1.8" />
      <circle cx="11.5" cy="12" r="1.6" fill="white" />
      <path d="M15.8 12H18.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CategoryIcon({
  category,
  className = 'h-3.5 w-3.5',
}: {
  category: TechnologyCategoryId;
  className?: string;
}): React.JSX.Element {
  switch (category) {
    case 'frontend-framework':
      return <Layers className={className} />;
    case 'backend':
      return <Server className={className} />;
    case 'cms':
      return <FileCode2 className={className} />;
    case 'language':
      return <Code2 className={className} />;
    case 'css-framework':
      return <Palette className={className} />;
    case 'analytics':
      return <BarChart3 className={className} />;
    case 'hosting':
      return <Cpu className={className} />;
    case 'cdn':
      return <Globe className={className} />;
    case 'payment':
      return <CreditCard className={className} />;
    case 'security':
      return <ShieldCheck className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'other':
      return <Boxes className={className} />;
  }
}

export function SourceIcon({ className = 'h-3 w-3' }: { className?: string }): React.JSX.Element {
  return <Activity className={className} />;
}

export function filterAndSortTechnologies(
  technologies: DetectedTechnology[],
  options: {
    searchQuery: string;
    selectedCategory: TechnologyCategoryId | 'all';
    sortMode: SortMode;
    showLowConfidence: boolean;
  },
): DetectedTechnology[] {
  const q = options.searchQuery.trim().toLowerCase();

  const filtered = technologies.filter((tech) => {
    if (!options.showLowConfidence && tech.confidence === 'low') return false;
    if (options.selectedCategory !== 'all' && tech.category !== options.selectedCategory) {
      return false;
    }
    if (!q) return true;
    return (
      tech.name.toLowerCase().includes(q) ||
      CATEGORY_META[tech.category].label.toLowerCase().includes(q) ||
      (tech.version && tech.version.toLowerCase().includes(q)) ||
      tech.evidence.some((e) => e.description.toLowerCase().includes(q))
    );
  });

  return [...filtered].sort((a, b) => {
    if (options.sortMode === 'alpha') {
      return a.name.localeCompare(b.name);
    }
    if (options.sortMode === 'confidence') {
      if (b.confidenceScore !== a.confidenceScore) {
        return b.confidenceScore - a.confidenceScore;
      }
      return a.name.localeCompare(b.name);
    }
    const catDiff = CATEGORY_META[a.category].order - CATEGORY_META[b.category].order;
    if (catDiff !== 0) return catDiff;
    if (b.confidenceScore !== a.confidenceScore) return b.confidenceScore - a.confidenceScore;
    return a.name.localeCompare(b.name);
  });
}
