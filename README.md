# AI Influencers on X

AI Influencers on X is a Railway-ready discovery app for exploring AI people, labs, companies, and media accounts on X through rankings, profile pages, methodology notes, and interactive relationship graphs.

## What Changed

This repo now supports:

1. Multi-page product structure:
   1. Home
   2. Rankings
   3. Profile page
   4. Methodology page
2. API-backed frontend instead of directly reading `constants.ts`
3. 2D and 3D graph views
4. Relationship modes:
   1. outgoing
   2. incoming
   3. mutual
   4. theme
5. xapi-based X/Twitter sync scripts
6. Railway-friendly Node app + Postgres architecture

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18 + TypeScript + Vite |
| Routing | React Router |
| Graph | react-force-graph-3d + react-force-graph-2d + Three.js |
| API server | Express |
| Data store | Postgres on Railway |
| Sync pipeline | xapi CLI + Node scripts |
| Analytics | Vercel Analytics |
| Styling | Tailwind via CDN |

## Local Development

### Prerequisites

1. Node.js 20+
2. Optional Postgres database
3. `XAPI_API_KEY` if you want to run sync scripts

### Install

```bash
npm install
```

### Frontend only

```bash
npm run dev
```

This runs Vite on port `3000` and proxies `/api/*` to `http://localhost:8787`.

### API server

```bash
npm run start
```

If `DATABASE_URL` is missing, the API falls back to `data/bootstrap/current.json`.

## Data Flow

### Bootstrap export

Generate JSON from the legacy `constants.ts` snapshot:

```bash
npm run export-bootstrap
```

### Seed Postgres

```bash
npm run seed-db
```

Required env:

```bash
DATABASE_URL=...
PGSSL=disable   # optional for local environments
```

### xapi sync

Dry run:

```bash
XAPI_API_KEY=... XAPI_DRY_RUN=true npm run sync:x
```

Useful env vars:

```bash
XAPI_API_KEY=...
XAPI_SEEDS=sama,OpenAI,GoogleDeepMind
XAPI_SYNC_LIMIT=30
XAPI_EDGE_LIMIT=100
XAPI_DRY_RUN=true
```

The sync script:

1. fetches X profiles through xapi
2. refreshes relationship edges
3. computes additions and rank changes
4. writes a new snapshot into `data/snapshots`
5. updates `data/bootstrap/current.json`

## Railway Deployment

Recommended Railway setup:

1. One `app` service
   1. Build command: `npm run build`
   2. Start command: `npm run start`
2. One `Postgres` service
3. One `sync` cron service
   1. Command: `npm run sync:x && npm run seed-db`

### Environment variables

For the `app` service:

```bash
DATABASE_URL=...
PORT=3000
PGSSL=disable   # optional, depends on your environment
```

For the `sync` service:

```bash
DATABASE_URL=...
XAPI_API_KEY=...
PGSSL=disable   # optional
```

## API Routes

1. `GET /api/health`
2. `GET /api/home`
3. `GET /api/rankings`
4. `GET /api/profile/:handle?mode=outgoing`
5. `GET /api/graph?mode=outgoing&focus=sama`
6. `GET /api/themes`
7. `GET /api/methodology`

## Tests

```bash
npx vitest run
```

## Build

```bash
npm run build
```
