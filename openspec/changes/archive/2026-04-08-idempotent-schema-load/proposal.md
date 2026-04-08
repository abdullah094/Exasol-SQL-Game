## Why

Clicking "Load Datasets" (or "Reload Datasets") fails with `object STAR_SYSTEMS already exists` (and the same for all 6 tables) when the schema was previously loaded. Users need to reload datasets after reconnecting or to reset data, but the current `CREATE TABLE` statements error out if the tables already exist.

## What Changes

- Change all 6 `CREATE TABLE` statements in `schema.sql` to `CREATE OR REPLACE TABLE` so they succeed whether the tables exist or not
- The `CREATE SCHEMA IF NOT EXISTS` already handles schema idempotency — only the tables need the fix

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- **`backend/datasets/schema.sql`** — 6 `CREATE TABLE` → `CREATE OR REPLACE TABLE`
- No backend/frontend code changes needed
- Exasol's `CREATE OR REPLACE TABLE` drops and recreates the table, which is the desired behavior for a full reload since seed.sql re-inserts all data
