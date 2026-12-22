# AV — Architecture and roadmap

## Visual identity
- Palette: near-black, graphite grey, champagne gold; no purple accents.
- Gold is reserved for primary actions, progress and focus states; grey is used for secondary surfaces and metadata.
- Motion remains subtle and supports reduced-motion preferences.

## Product principles
- Local-first: personal records remain in the browser's IndexedDB on the device.
- Offline-capable PWA: the installed shell and app assets are cached by the service worker.
- No account, server, analytics SDK, or cloud sync in v1.
- User-controlled JSON export/import is required before production use.
- Mobile-first layout with accessible controls and reduced-motion support.

## Stack
- React + TypeScript + Vite: application and build pipeline.
- Dexie + IndexedDB: structured local persistence.
- Framer Motion: page transitions and micro-interactions.
- Recharts: charts in analytics modules.
- Three.js / React Three Fiber: optional decorative 3D scene, lazy-loaded and disabled under reduced motion / low-power conditions.
- vite-plugin-pwa: manifest, service worker, offline asset cache.
- GitHub repository + GitHub Actions: source history and static deployment to GitHub Pages.

## Data domains
1. Goals: title, description, category, priority, target date, progress, milestones, status.
2. Habits: title, cadence, target, start date, archived flag; daily completion records.
3. Training: sessions, exercises, sets, reps, load, duration, notes.
4. Nutrition: meals, food items, portion grams, kcal, protein, fat, carbohydrates; daily totals.
5. Water: timestamped volume entries and configurable daily target.
6. Sleep: bedtime, wake time, duration, quality, notes.
7. Books: title, author, status, page count, current page, rating, notes.
8. Movies/series: title, type, status, season/episode, rating, watch dates.
9. Learning/self-development: skills, resources, sessions, milestones.
10. Finance/work: income, expenses, projects, tasks, payment status.
11. Relationships: important dates and private notes.
12. Journal: dated entries, tags, mood, search.
13. Wishlist: item, estimated price, priority, link, purchased status.
14. Analytics: derived metrics; do not store redundant totals when they can be calculated.

## Persistence and privacy
- IndexedDB is the source of truth; localStorage is reserved for lightweight preferences only.
- Versioned Dexie migrations must preserve existing records.
- Export all tables to a versioned JSON backup; validate imports before replacing or merging.
- Browser/site-data clearing can erase IndexedDB. A backup reminder should be visible.
- Local browser storage is not equivalent to encrypted vault storage. Do not store passwords, payment-card data, or highly sensitive secrets.
- iOS Safari may evict site data under storage pressure; backups remain important.

## Navigation
- Dashboard
- Goals and dreams
- Habits
- Training
- Nutrition / macros
- Water
- Sleep
- Books
- Films and series
- Learning
- Self-development
- Finance
- Work and income
- Relationships
- Journal and notes
- Wishlist
- Statistics
- Settings / backup

## Delivery phases
- Phase 0 — repository scaffold, responsive shell, local database, initial habits/water/goals/journal flows.
- Phase 1 — complete CRUD for every module and input validation.
- Phase 2 — nutrition food catalogue, serving/gram calculations, daily macro totals; no fabricated food data.
- Phase 3 — charts, streak logic, cross-module dashboard, date filters.
- Phase 4 — JSON export/import, migration tests, empty/error states, accessibility and reduced-motion QA.
- Phase 5 — GitHub Actions deployment, install on iPhone, offline QA and backup/restore test.

## Current scaffold status
Implemented in the starter: navigation shell, dark responsive styling, motion transitions, IndexedDB schema for habits/water/goals/journal, and basic create/read interactions for those four areas.
Not implemented yet: full module CRUD, macro food database, training and sleep forms, library tracking, finance, relations, wishlist, analytics, backup/restore, automated tests, and GitHub Actions deployment.
