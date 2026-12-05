# TechLens — Website Technology Detector

A privacy-first browser extension that inspects website technology stacks with evidence-backed confidence scoring, version extraction, stack comparisons, and local developer exports.

Built with **WXT**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand**, and **Vitest**.

---

## Features

- **Multi-Signal Detection Engine** (`src/engine/detector.ts`)
  Collects and normalizes signals across HTML head/body samples, script URLs, inline script snippets, CSS URLs/variables/classes, meta tags, DOM markers, `MAIN`-world JavaScript globals, cookie names, and optional HTTP response headers.
- **Evidence-Backed Confidence Scoring** (`src/engine/confidence.ts`)
  Scores detections from `0` to `100` (`low`, `medium`, `high`) using diminishing returns within single sources, corroboration bonuses across independent detection sources, deterministic architectural implications (e.g., meta-frameworks implying underlying libraries/languages), and verified version extraction.
- **12 Categories & 58 Modular Fingerprints** (`src/engine/fingerprints/`)
  Covers Frontend Frameworks, Backend Technologies, CMS & Site Builders, Programming Languages, CSS Frameworks & UI Kits, Analytics & Telemetry, Hosting & Cloud, CDN & Edge Networks, Payment Systems, Security & Bot Protection, Databases & BaaS, and Libraries/Fonts/Tools.
- **Popup, Dashboard & Options Pages** (`src/entrypoints/`)
  - **Popup**: Instant active-tab inspection with search, category filters, sorting, low-confidence toggle, and per-technology evidence inspection (`TechDetailDialog`).
  - **Dashboard**: Full-tab workspace featuring **Overview**, **Compare** (side-by-side stack diff, version drift, and similarity percentage), **Trends** (technology adoption across local scan history), **History**, and **Settings**.
  - **Options**: Dedicated settings view for privacy, optional permissions, scanning behavior, and local history management.
- **Local Export Formats** (`src/export/exporters.ts`)
  Download scan reports as structured **JSON** or RFC-4180 **CSV**, or copy a formatted **text summary**—generated entirely locally.
- **Privacy-First Permissions** (`wxt.config.ts`, `src/entrypoints/background.ts`)
  - Uses minimal core permissions (`activeTab`, `scripting`, `storage`, `tabs`).
  - HTTP header inspection uses **optional** `webRequest` and host permissions, restricts inspection to a curated `SAFE_HEADER_ALLOWLIST`, and records only `set-cookie` **names** (never cookie values or session tokens).
  - All detection, comparison, history storage, and exporting run locally in the browser.

---

## Tech Stack

- **Extension Framework:** [WXT](https://wxt.dev/) (`wxt` + `@wxt-dev/module-react`)
- **UI:** React 19, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **State & Validation:** Zustand, Zod
- **Language & Tooling:** TypeScript, Vitest

---

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- [pnpm](https://pnpm.io/) (the repository includes `pnpm-lock.yaml`)

### Installation

```powershell
pnpm install
```

### Development

Start the development build with hot reload:

```powershell
# Chrome / Chromium
pnpm dev

# Firefox
pnpm dev:firefox
```

WXT launches or builds into `.output/` so you can load the unpacked extension in your browser.

### Build & Package

```powershell
# Production extension build
pnpm build

# Package extension zip
pnpm zip
```

### Type Checking & Tests

```powershell
# TypeScript check
pnpm compile

# Run Vitest unit tests
pnpm test

# Watch mode
pnpm test:watch
```

---

## Project Structure

```text
TechLens/
├── public/icon/                 # Extension icons (16, 32, 48, 128)
├── src/
│   ├── analysis/                # Stack comparison & local trend calculations
│   ├── collectors/              # DOM collector & MAIN-world global probe
│   ├── components/
│   │   ├── tech/                # Confidence badges, cards, modals, exports, settings
│   │   └── ui/                  # Reusable UI primitives
│   ├── engine/
│   │   ├── fingerprints/        # Modular per-category technology fingerprints
│   │   ├── __tests__/           # Detector, confidence, version & coverage tests
│   │   ├── categories.ts        # 12 category definitions & ordering
│   │   ├── confidence.ts        # Evidence scoring & corroboration logic
│   │   ├── detector.ts          # Core detection & implication pipeline
│   │   ├── matchers.ts          # Pattern matching across signal sources
│   │   ├── normalizer.ts        # Collected signal normalization
│   │   ├── types.ts             # Shared TypeScript domain types
│   │   └── version.ts           # Verified version selection
│   ├── entrypoints/
│   │   ├── background.ts        # Service worker, optional header capture & scan orchestration
│   │   ├── content-collector.ts # Content script signal collector
│   │   ├── popup/               # Extension popup UI
│   │   ├── dashboard/           # Full-page dashboard (Overview, Compare, Trends, History, Settings)
│   │   └── options/             # Extension options page
│   ├── export/                  # JSON, CSV, and text summary exporters
│   ├── lib/                     # Messaging helpers and utilities
│   ├── state/                   # Zustand store
│   ├── storage/                 # Browser storage adapter
│   └── styles/                  # Global Tailwind CSS styles
├── wxt.config.ts                # WXT & Manifest configuration
├── vitest.config.ts             # Vitest configuration
├── tsconfig.json                # TypeScript configuration
└── package.json
```

---

## Adding New Fingerprints

TechLens uses a modular fingerprint registry in `src/engine/fingerprints/index.ts`. To add a new technology:

1. Open the matching category file in `src/engine/fingerprints/` (for example, `frontendFrameworks.ts` or `cdn.ts`).
2. Add a `TechnologyFingerprint` entry with its evidence matchers, weights, optional version extractors, and optional `implies` rules.
3. Add test coverage under `src/engine/__tests__/` and run `pnpm test`.
