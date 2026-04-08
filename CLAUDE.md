# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

Exasol Space Explorer — a story-driven SQL learning game that teaches the Exasol SQL dialect. Players connect to their own Exasol instance, load space-themed datasets, and complete 15 missions (easy/medium/hard) through an in-browser SQL editor.

## Running the App

```bash
# Backend (FastAPI on port 8000, auto-reload)
pip install -r backend/requirements.txt
python run.py

# Frontend (Vite dev server on port 5173, proxies /api to backend)
cd frontend
npm install
npm run dev
```

Both servers must run simultaneously. Frontend proxies `/api/*` to `localhost:8000` via vite.config.ts.

## Architecture

**Backend** (Python/FastAPI): `backend/main.py` mounts 4 routers:
- `routers/connection.py` — POST `/api/connect` (multipart with optional TLS cert), DELETE `/api/disconnect`, GET `/api/status`
- `routers/datasets.py` — POST `/api/datasets/load`, GET `/api/datasets/status`
- `routers/challenges.py` — GET `/api/challenges`, GET `/api/challenges/{id}`, POST `/api/challenges/{id}/submit`
- `routers/query.py` — POST `/api/query` (free-run SELECT/WITH only)

**Frontend** (React/TypeScript/Vite): Three pages (`ConnectPage` → `DashboardPage` → `ChallengePage`) with Zustand state management and CodeMirror 6 SQL editor.

## Key Patterns

**Singleton ConnectionManager** (`backend/services/db.py`): Holds one PyExasol connection in memory. TLS certs are written to a temp file and cleaned up on disconnect. Query timeout set to 30s on connect. Results capped at 1000 rows.

**Challenge JSON files** (`backend/challenges/`): Each challenge is a standalone JSON file (e.g., `easy_01.json`) loaded from disk by `routers/challenges.py`. Schema: id, title, difficulty, order, story, objective, hints, tables_used, allows_ddl, validation.rules[], solution, reward_text.

**Validation engine** (`backend/services/validator.py`): Rule-based query result checker using Python match/case. Eight rule types: `columns_present`, `no_column`, `row_count`, `order_check`, `value_at`, `value_in_column`, `distinct_count`, `aggregate_check`. Column matching is case-insensitive. All rules must pass for a challenge to be marked complete.

**SQL safety**: Free-run queries require `SELECT`/`WITH` prefix. Challenge submissions enforce the same unless `allows_ddl: true` (hard-level UDF challenges).

**Level progression**: Frontend Zustand store (`stores/useAppStore.ts`) persists completed challenge IDs to localStorage under key `"exasol-space-explorer-progress"`. Level unlock: easy always open, medium requires all 5 easy done, hard requires all 5 medium done.

## Dataset

Six tables in `SPACE_EXPLORER` schema, defined in `backend/datasets/schema.sql` and seeded by `backend/datasets/seed.sql` (~810 rows total). Loaded via `/api/datasets/load` which splits on `;` and executes sequentially.

## Adding a New Challenge

1. Create `backend/challenges/{difficulty}_{nn}.json` following the existing schema
2. Update the `order` field to be globally sequential (1-15 currently)
3. Use validation rule types from `services/validator.py`
4. If the challenge requires DDL (e.g., CREATE SCRIPT), set `allows_ddl: true`
5. Reference only tables from `SPACE_EXPLORER` schema in `tables_used`
