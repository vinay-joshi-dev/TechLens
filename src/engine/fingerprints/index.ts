import type { TechnologyFingerprint } from '../types';
import { ANALYTICS_FINGERPRINTS } from './analytics';
import { BACKEND_FINGERPRINTS } from './backendTechnologies';
import { CDN_FINGERPRINTS } from './cdn';
import { CMS_FINGERPRINTS } from './cms';
import { CSS_FRAMEWORK_FINGERPRINTS } from './cssFrameworks';
import { DATABASE_FINGERPRINTS } from './databases';
import { FRONTEND_FRAMEWORK_FINGERPRINTS } from './frontendFrameworks';
import { HOSTING_FINGERPRINTS } from './hosting';
import { LANGUAGE_FINGERPRINTS } from './languages';
import { OTHER_FINGERPRINTS } from './other';
import { PAYMENT_FINGERPRINTS } from './payments';
import { SECURITY_FINGERPRINTS } from './security';

/**
 * Modular fingerprint registry.
 * Add new technologies to the appropriate category module without modifying the detection engine.
 */
export const ALL_FINGERPRINTS: TechnologyFingerprint[] = [
  ...FRONTEND_FRAMEWORK_FINGERPRINTS,
  ...BACKEND_FINGERPRINTS,
  ...CMS_FINGERPRINTS,
  ...LANGUAGE_FINGERPRINTS,
  ...CSS_FRAMEWORK_FINGERPRINTS,
  ...ANALYTICS_FINGERPRINTS,
  ...HOSTING_FINGERPRINTS,
  ...CDN_FINGERPRINTS,
  ...PAYMENT_FINGERPRINTS,
  ...SECURITY_FINGERPRINTS,
  ...DATABASE_FINGERPRINTS,
  ...OTHER_FINGERPRINTS,
];

export const FINGERPRINT_MAP: ReadonlyMap<string, TechnologyFingerprint> = new Map(
  ALL_FINGERPRINTS.map((fp) => [fp.id, fp]),
);
