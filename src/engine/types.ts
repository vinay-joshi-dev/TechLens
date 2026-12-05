import { z } from 'zod';

export const TECHNOLOGY_CATEGORIES = [
  'frontend-framework',
  'backend',
  'cms',
  'language',
  'css-framework',
  'analytics',
  'hosting',
  'cdn',
  'payment',
  'security',
  'database',
  'other',
] as const;

export const TechnologyCategorySchema = z.enum(TECHNOLOGY_CATEGORIES);
export type TechnologyCategoryId = z.infer<typeof TechnologyCategorySchema>;

export const DETECTION_SOURCES = [
  'html',
  'script',
  'css',
  'meta',
  'header',
  'cookie',
  'global',
  'dom',
  'implication',
] as const;

export const DetectionSourceSchema = z.enum(DETECTION_SOURCES);
export type DetectionSource = z.infer<typeof DetectionSourceSchema>;

export const ConfidenceLevelSchema = z.enum(['high', 'medium', 'low']);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

export const PatternRuleSchema = z.object({
  pattern: z.string().min(1),
  flags: z.string().optional(),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
  versionGroup: z.number().int().min(1).optional(),
});
export type PatternRule = z.infer<typeof PatternRuleSchema>;

export const HeaderPatternRuleSchema = z.object({
  name: z.string().min(1),
  pattern: z.string().min(1),
  flags: z.string().optional(),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
  versionGroup: z.number().int().min(1).optional(),
});
export type HeaderPatternRule = z.infer<typeof HeaderPatternRuleSchema>;

export const MetaPatternRuleSchema = z.object({
  name: z.string().min(1),
  pattern: z.string().min(1),
  flags: z.string().optional(),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
  versionGroup: z.number().int().min(1).optional(),
});
export type MetaPatternRule = z.infer<typeof MetaPatternRuleSchema>;

export const GlobalPatternRuleSchema = z.object({
  path: z.string().min(1),
  valuePattern: z.string().optional(),
  flags: z.string().optional(),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
  versionGroup: z.number().int().min(1).optional(),
  isVersionSource: z.boolean().optional(),
});
export type GlobalPatternRule = z.infer<typeof GlobalPatternRuleSchema>;

export const DomPatternRuleSchema = z.object({
  selector: z.string().min(1),
  attribute: z.string().optional(),
  pattern: z.string().optional(),
  flags: z.string().optional(),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
  versionGroup: z.number().int().min(1).optional(),
});
export type DomPatternRule = z.infer<typeof DomPatternRuleSchema>;

export const CookiePatternRuleSchema = z.object({
  namePattern: z.string().min(1),
  flags: z.string().optional(),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
});
export type CookiePatternRule = z.infer<typeof CookiePatternRuleSchema>;

export const CssUtilityThresholdSchema = z.object({
  minMatchedFamilies: z.number().int().min(1),
  families: z.array(
    z.object({
      label: z.string().min(1),
      pattern: z.string().min(1),
    }),
  ),
  weight: z.number().min(1).max(100),
  description: z.string().min(1),
});
export type CssUtilityThreshold = z.infer<typeof CssUtilityThresholdSchema>;

export const ImplicationRuleSchema = z.object({
  id: z.string().min(1),
  reason: z.string().min(1),
  weight: z.number().min(1).max(100),
});
export type ImplicationRule = z.infer<typeof ImplicationRuleSchema>;

export const TechnologyFingerprintSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: TechnologyCategorySchema,
  website: z.string().url(),
  description: z.string().min(1),
  developerInsight: z.string().min(1),
  related: z.array(z.string()).optional(),
  implies: z.array(ImplicationRuleSchema).optional(),
  minConfidenceScore: z.number().min(1).max(100).optional(),
  htmlPatterns: z.array(PatternRuleSchema).optional(),
  scriptPatterns: z.array(PatternRuleSchema).optional(),
  inlineScriptPatterns: z.array(PatternRuleSchema).optional(),
  cssPatterns: z.array(PatternRuleSchema).optional(),
  cssVarPatterns: z.array(PatternRuleSchema).optional(),
  cssUtilityThreshold: CssUtilityThresholdSchema.optional(),
  metaPatterns: z.array(MetaPatternRuleSchema).optional(),
  headerPatterns: z.array(HeaderPatternRuleSchema).optional(),
  cookiePatterns: z.array(CookiePatternRuleSchema).optional(),
  globalPatterns: z.array(GlobalPatternRuleSchema).optional(),
  domPatterns: z.array(DomPatternRuleSchema).optional(),
});
export type TechnologyFingerprint = z.infer<typeof TechnologyFingerprintSchema>;

export const DomMarkerSignalSchema = z.object({
  selector: z.string(),
  matched: z.boolean(),
  attrName: z.string().optional(),
  attrValue: z.string().optional(),
  textSnippet: z.string().optional(),
});
export type DomMarkerSignal = z.infer<typeof DomMarkerSignalSchema>;

export const CollectedSignalsSchema = z.object({
  url: z.string(),
  domain: z.string(),
  title: z.string(),
  collectedAt: z.number(),
  htmlHead: z.string(),
  htmlSample: z.string(),
  scriptUrls: z.array(z.string()),
  inlineScriptSnippets: z.array(z.string()),
  cssUrls: z.array(z.string()),
  cssVarNames: z.array(z.string()),
  sampleClasses: z.array(z.string()),
  metaTags: z.array(z.object({ name: z.string(), content: z.string() })),
  headers: z.record(z.string(), z.string()),
  cookieNames: z.array(z.string()),
  globals: z.record(z.string(), z.union([z.string(), z.boolean()])),
  domMarkers: z.array(DomMarkerSignalSchema),
  headerCaptureActive: z.boolean(),
});
export type CollectedSignals = z.infer<typeof CollectedSignalsSchema>;

export const DetectionEvidenceSchema = z.object({
  source: DetectionSourceSchema,
  description: z.string(),
  matchedValue: z.string(),
  weight: z.number(),
});
export type DetectionEvidence = z.infer<typeof DetectionEvidenceSchema>;

export const DetectedTechnologySchema = z.object({
  id: z.string(),
  name: z.string(),
  category: TechnologyCategorySchema,
  website: z.string(),
  description: z.string(),
  developerInsight: z.string(),
  version: z.string().nullable(),
  versionEvidence: z.string().nullable(),
  confidence: ConfidenceLevelSchema,
  confidenceScore: z.number().min(0).max(100),
  sources: z.array(DetectionSourceSchema),
  evidence: z.array(DetectionEvidenceSchema),
  related: z.array(z.string()),
});
export type DetectedTechnology = z.infer<typeof DetectedTechnologySchema>;

export const ScanResultSchema = z.object({
  id: z.string(),
  url: z.string(),
  domain: z.string(),
  title: z.string(),
  scannedAt: z.number(),
  durationMs: z.number(),
  headerCaptureActive: z.boolean(),
  technologies: z.array(DetectedTechnologySchema),
  categoryCounts: z.record(TechnologyCategorySchema, z.number()),
});
export type ScanResult = z.infer<typeof ScanResultSchema>;

export const ExtensionSettingsSchema = z.object({
  theme: z.enum(['system', 'light', 'dark']).default('system'),
  autoScanOnNavigation: z.boolean().default(true),
  privacyMode: z.boolean().default(true),
  maxHistoryItems: z.number().int().min(10).max(500).default(100),
  showLowConfidence: z.boolean().default(false),
});
export type ExtensionSettings = z.infer<typeof ExtensionSettingsSchema>;
