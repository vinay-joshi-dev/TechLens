import type { TechnologyFingerprint } from '../types';

export const LANGUAGE_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'language',
    website: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    description: 'Core scripting language of the web powering client-side interactivity and browser APIs.',
    developerInsight:
      'Detected when external or inline executable JavaScript assets are actively served to the page.',
    minConfidenceScore: 50,
    scriptPatterns: [
      {
        pattern: '\\.(?:m?js)(?:\\?|$)',
        weight: 60,
        description: 'Detected external JavaScript module or script asset.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: '(?:function|const|let|var|window\\.|document\\.)',
        weight: 55,
        description: 'Detected executable inline JavaScript block.',
      },
    ],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'language',
    website: 'https://www.typescriptlang.org',
    description: 'Statically typed superset of JavaScript that compiles to clean JavaScript.',
    developerInsight:
      'Only reported when public TypeScript source markers (.ts/.tsx references, Vite TS dev markers, or explicit compiler markers) are exposed.',
    related: ['javascript', 'react', 'nextjs', 'angular'],
    minConfidenceScore: 65,
    scriptPatterns: [
      {
        pattern: '\\.tsx?(?:\\?|$)',
        weight: 80,
        description: 'Detected direct TypeScript (.ts/.tsx) script module reference.',
      },
    ],
    inlineScriptPatterns: [
      {
        pattern: 'sourceMappingURL=.*\\.tsx?\\.map',
        weight: 85,
        description: 'Detected TypeScript source map reference.',
      },
    ],
    htmlPatterns: [
      {
        pattern: 'src="[^"]+\\.tsx?(?:\\?[^"]*)?"',
        weight: 80,
        description: 'Detected TypeScript entry module in HTML.',
      },
    ],
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'language',
    website: 'https://www.php.net',
    description: 'Server-side scripting language widely used for web backends and CMS platforms.',
    developerInsight:
      'Detected only via explicit PHP headers, PHPSESSID cookies, .php endpoints, or verified PHP frameworks (WordPress/Laravel/Drupal).',
    related: ['wordpress', 'laravel', 'drupal'],
    minConfidenceScore: 55,
    headerPatterns: [
      {
        name: 'x-powered-by',
        pattern: 'PHP(?:/([\\d.]+))?',
        weight: 90,
        description: 'Detected PHP X-Powered-By HTTP response header.',
        versionGroup: 1,
      },
      {
        name: 'server',
        pattern: 'PHP/([\\d.]+)',
        weight: 85,
        description: 'Detected PHP version in Server HTTP header.',
        versionGroup: 1,
      },
    ],
    cookiePatterns: [
      {
        namePattern: '^PHPSESSID$',
        weight: 80,
        description: 'Detected PHP default session cookie (PHPSESSID).',
      },
    ],
    htmlPatterns: [
      {
        pattern: '(?:href|action)="[^"#?]+\\.php(?:\\?|")',
        weight: 60,
        description: 'Detected .php endpoint link or form action in HTML.',
      },
    ],
  },
  {
    id: 'python',
    name: 'Python',
    category: 'language',
    website: 'https://www.python.org',
    description: 'Versatile programming language popular for web backends, APIs, and data platforms.',
    developerInsight:
      'Reported only from explicit WSGI/ASGI server headers (Gunicorn, Uvicorn, Werkzeug, Python) or confirmed Django markers.',
    related: ['django'],
    minConfidenceScore: 60,
    headerPatterns: [
      {
        name: 'server',
        pattern: '\\b(?:Python/([\\d.]+)|gunicorn(?:/([\\d.]+))?|uvicorn|Werkzeug(?:/([\\d.]+))?|Waitress)\\b',
        weight: 85,
        description: 'Detected Python WSGI/ASGI server signature in Server header.',
        versionGroup: 1,
      },
    ],
  },
  {
    id: 'ruby',
    name: 'Ruby',
    category: 'language',
    website: 'https://www.ruby-lang.org',
    description: 'Dynamic, object-oriented language known for developer ergonomics and Ruby on Rails.',
    developerInsight:
      'Reported only from explicit Ruby server headers (Puma, Unicorn, Phusion Passenger) or confirmed Rails markers.',
    related: ['rails'],
    minConfidenceScore: 60,
    headerPatterns: [
      {
        name: 'server',
        pattern: '\\b(?:Puma|Unicorn|Thin|WEBrick|Phusion Passenger)\\b',
        weight: 80,
        description: 'Detected Ruby application server in Server HTTP header.',
      },
    ],
  },
];
