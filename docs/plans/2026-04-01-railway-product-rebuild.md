# Railway Product Rebuild Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the project into a Railway-ready app with API routes, Postgres-backed data access, multi-page frontend, graph mode enhancements, and xapi-based sync scripts.

**Architecture:** A single Node app serves both the Vite frontend build and JSON API endpoints, backed by Postgres. A separate sync script uses xapi to populate snapshots and relationship data. Frontend reads only from `/api/*`.

**Tech Stack:** React, TypeScript, Vite, Express, pg, react-router-dom, vitest

---

### Task 1: Add test harness and shared utility tests

**Files:**
- Create: `vitest.config.ts`
- Create: `tests/data-utils.test.ts`
- Create: `src/lib/data-utils.ts`
- Modify: `package.json`

**Step 1: Write the failing test**

Add tests for:
- website URL normalization
- relationship filtering by mode
- simple snapshot diff calculation

**Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-utils.test.ts`

**Step 3: Write minimal implementation**

Implement only the utilities needed to make the tests pass.

**Step 4: Run test to verify it passes**

Run: `npx vitest run tests/data-utils.test.ts`

### Task 2: Create API server and database layer

**Files:**
- Create: `server/index.ts`
- Create: `server/db.ts`
- Create: `server/schema.sql`
- Create: `server/routes/*.ts`
- Modify: `package.json`

**Step 1: Write the failing test**

Add tests for API response shaping helpers instead of full HTTP server.

**Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-utils.test.ts`

**Step 3: Write minimal implementation**

Create DB access helpers and API route handlers:
- `home`
- `rankings`
- `profile`
- `graph`
- `themes`
- `methodology`

**Step 4: Run test to verify it passes**

Run: `npx vitest run`

### Task 3: Build frontend routing shell

**Files:**
- Modify: `App.tsx`
- Create: `pages/HomePage.tsx`
- Create: `pages/RankingsPage.tsx`
- Create: `pages/ProfilePage.tsx`
- Create: `pages/MethodologyPage.tsx`
- Create: `components/Layout.tsx`
- Create: `src/lib/api.ts`

**Step 1: Write the failing test**

Add tests for route-level data mapping utilities if needed.

**Step 2: Run test to verify it fails**

Run: `npx vitest run`

**Step 3: Write minimal implementation**

Wire React Router, page shells, loading states, and API fetching helpers.

**Step 4: Run test to verify it passes**

Run: `npx vitest run`

### Task 4: Upgrade graph interactions

**Files:**
- Modify: `components/Graph3D.tsx`
- Create: `components/Graph2D.tsx`
- Create: `components/GraphPanel.tsx`

**Step 1: Write the failing test**

Add tests for graph mode filtering and recommendation inputs.

**Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-utils.test.ts`

**Step 3: Write minimal implementation**

Support:
- 2D / 3D toggle
- outgoing / incoming / mutual / theme modes
- focused node graph rendering

**Step 4: Run test to verify it passes**

Run: `npx vitest run`

### Task 5: Add theme filters, recommendations, and change feeds

**Files:**
- Modify: `pages/HomePage.tsx`
- Modify: `pages/RankingsPage.tsx`
- Modify: `pages/ProfilePage.tsx`
- Create: `components/RecommendationList.tsx`
- Create: `components/ThemeFilters.tsx`

**Step 1: Write the failing test**

Add tests covering:
- theme extraction
- recommendation ranking
- recent additions / risers diff

**Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-utils.test.ts`

**Step 3: Write minimal implementation**

Render recent additions, rising accounts, theme filters, and next-follow suggestions.

**Step 4: Run test to verify it passes**

Run: `npx vitest run`

### Task 6: Replace constants.ts data path with bootstrap JSON + Postgres

**Files:**
- Create: `data/bootstrap/current.json`
- Create: `scripts/exportConstantsToJson.mjs`
- Create: `scripts/seedDatabase.mjs`
- Modify: `package.json`

**Step 1: Write the failing test**

Add tests for bootstrap data parsing and seed shaping.

**Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-utils.test.ts`

**Step 3: Write minimal implementation**

Generate JSON from legacy constants and seed DB from JSON.

**Step 4: Run test to verify it passes**

Run: `npx vitest run`

### Task 7: Add xapi-based sync scripts

**Files:**
- Create: `scripts/lib/xapiClient.mjs`
- Create: `scripts/syncXProfiles.mjs`
- Create: `scripts/updateSnapshotDiffs.mjs`
- Modify: `package.json`

**Step 1: Write the failing test**

Add tests for xapi response normalization helpers.

**Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-utils.test.ts`

**Step 3: Write minimal implementation**

Implement:
- user profile fetch
- following fetch
- followers fetch
- snapshot persistence
- diff calculation

**Step 4: Run test to verify it passes**

Run: `npx vitest run`

### Task 8: Final polish and verification

**Files:**
- Modify: `README.md`
- Modify: `vite.config.ts`
- Modify: `index.html`

**Step 1: Verify lint/build/test paths**

Run:
- `npx vitest run`
- `npm run build`

**Step 2: Verify app server starts**

Run:
- `npm run start`

**Step 3: Document Railway usage**

Update README with:
- env vars
- Railway service setup
- cron sync flow
