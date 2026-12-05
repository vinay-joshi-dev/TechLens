import type { TechnologyFingerprint } from '../types';

export const DATABASE_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'database',
    website: 'https://firebase.google.com',
    description: 'Google app development platform with Firestore, Realtime Database, and Auth.',
    developerInsight:
      'Detected strictly via Firebase SDK scripts, globals, or public firebaseio.com / initializeApp markers.',
    related: ['firebase-hosting'],
    minConfidenceScore: 60,
    scriptPatterns: [
      {
        pattern: 'gstatic\\.com/firebasejs/([\\d.]+)/firebase-',
        weight: 90,
        description: 'Detected Firebase JS SDK CDN script.',
        versionGroup: 1,
      },
      {
        pattern: '/__/firebase/(?:([\\d.]+)/)?firebase-(?:app|firestore|database|auth)',
        weight: 85,
        description: 'Detected Firebase SDK bundle.',
        versionGroup: 1,
      },
    ],
    globalPatterns: [
      {
        path: 'firebase.SDK_VERSION',
        weight: 90,
        description: 'Detected Firebase SDK runtime version global.',
        isVersionSource: true,
      },
      {
        path: 'firebase',
        weight: 70,
        description: 'Detected window.firebase SDK global.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: 'firebase\\.initializeApp\\(|firebaseio\\.com',
        weight: 80,
        description: 'Detected Firebase initialization or Realtime Database endpoint.',
      },
    ],
  },
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'database',
    website: 'https://supabase.com',
    description: 'Open-source Postgres developer platform with Auth, Realtime, Edge Functions, and Storage.',
    developerInsight:
      'Detected strictly via public *.supabase.co endpoints, @supabase/supabase-js CDN scripts, or window.supabase.',
    minConfidenceScore: 65,
    scriptPatterns: [
      {
        pattern: '@supabase/supabase-js(?:@([\\d.]+))?',
        weight: 90,
        description: 'Detected @supabase/supabase-js client SDK script.',
        versionGroup: 1,
      },
    ],
    globalPatterns: [
      {
        path: 'supabase',
        weight: 75,
        description: 'Detected window.supabase client global.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: 'https://[a-z0-9]{12,}\\.supabase\\.co',
        weight: 85,
        description: 'Detected public Supabase project API URL (*.supabase.co).',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'https://[a-z0-9]{12,}\\.supabase\\.co',
        weight: 80,
        description: 'Detected Supabase project endpoint in page markup.',
      },
    ],
  },
  {
    id: 'mongodb-atlas',
    name: 'MongoDB Atlas',
    category: 'database',
    website: 'https://www.mongodb.com/atlas',
    description: 'Cloud-hosted MongoDB database and App Services platform.',
    developerInsight:
      'Detected ONLY when explicit public Atlas App Services / Realm / Data API endpoints appear in client assets.',
    minConfidenceScore: 70,
    scriptPatterns: [
      {
        pattern: 'realm-web|mongodb-stitch-browser-sdk',
        weight: 85,
        description: 'Detected MongoDB Atlas App Services / Realm browser SDK.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: 'https://[a-z0-9.-]*(?:realm\\.mongodb\\.com|services\\.cloud\\.mongodb\\.com|data\\.mongodb-api\\.com)',
        weight: 90,
        description: 'Detected explicit MongoDB Atlas App Services / Data API endpoint.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'https://[a-z0-9.-]*(?:realm\\.mongodb\\.com|services\\.cloud\\.mongodb\\.com|data\\.mongodb-api\\.com)',
        weight: 85,
        description: 'Detected MongoDB Atlas public service URL.',
      },
    ],
  },
];
