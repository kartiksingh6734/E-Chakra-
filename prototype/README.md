# E-CHAKRA collector PWA

This directory contains the executable collector prototype and recycler demo mode.

**[Open the live E-CHAKRA prototype](https://kartiksingh6734.github.io/E-Chakra-/)** · [Project overview](../README.md) · [Run locally](../docs/setup.md) · [Demo](../docs/demo.md) · [Architecture](../docs/system-architecture.md) · [Tests](../docs/testing.md) · [Limitations](../docs/limitations.md)

## Quick start

Use Node 24 and pnpm 11.25.0. No cloud credentials are needed for local development.

```bash
pnpm install --frozen-lockfile
pnpm run build
pnpm run db:local
pnpm run dev
```

Open `http://localhost:5173`. `db:local` applies migrations locally and can be repeated safely. Use the [synthetic walkthrough](../docs/demo.md); no dataset seed is required.

```bash
pnpm run verify
```

Verification covers documentation links, ESLint, types, regression tests, service-worker syntax, the build and the API on an isolated fresh local database. Manual installation/camera/offline reload tests remain separate.

## GitHub Pages release

`pnpm run build:pages` produces the static site in `dist-pages/` for the `/E-Chakra-/` repository path. Preview it with `pnpm exec vite preview --config vite.pages.config.ts`. To republish, copy the generated site into the root of the `gh-pages` branch, preserving that branch's `firebase-config.json`. The build includes an empty configuration for a fresh installation. The deployed file supplies the public Firebase web settings without a rebuild. [Public site and activation guide](../docs/github-pages.md)

## Code map

| Path | Responsibility |
| --- | --- |
| [app/collector-app.tsx](app/collector-app.tsx) | Collector/recycler demonstration UI |
| [lib/domain.ts](lib/domain.ts) | Workflow, quantities, offer and payment rules |
| [lib/offline.ts](lib/offline.ts) | IndexedDB drafts/media and API helpers |
| [lib/i18n.ts](lib/i18n.ts) | Hindi, Marathi and English copy |
| [app/api/ec/route.ts](app/api/ec/route.ts) | Scoped profile/lot API |
| [app/api/media/route.ts](app/api/media/route.ts) | Private attachments |
| [db/schema.ts](db/schema.ts), [drizzle/](drizzle/) | D1 schema and generated migration |
| [public/sw.js](public/sw.js) | Production app-shell cache |
| [tests/](tests/) | Domain and compiled-API checks |

The Pages PWA provides a collector ledger for named quotes and confirmed receipts. The open practice workspace uses a separate browser database. The Worker demonstration has synthetic buyers and a single-owner role switch. Manual category selection is not AI inference; payment records do not move funds. See [security](../SECURITY.md) before adapting the hosted identity mechanism.
