## Context

`schema.sql` uses `CREATE TABLE` which fails if the table already exists. Exasol supports `CREATE OR REPLACE TABLE` which drops and recreates the table atomically. Since dataset loading always runs both schema.sql and seed.sql together (full reload), replacing existing tables is the correct behavior.

## Goals / Non-Goals

**Goals:**
- Make "Load Datasets" / "Reload Datasets" work idempotently

**Non-Goals:**
- Incremental/partial data loading
- Schema migration or versioning

## Decisions

### Use `CREATE OR REPLACE TABLE` instead of `DROP TABLE IF EXISTS` + `CREATE TABLE`

`CREATE OR REPLACE` is a single atomic statement in Exasol — cleaner and safer than a two-step drop+create. No risk of a table being dropped but not recreated if the connection drops mid-operation.

## Risks / Trade-offs

- **[Data loss on reload]** `CREATE OR REPLACE` drops existing data → This is intentional; seed.sql immediately repopulates all rows. The UI button already says "Reload Datasets" which implies a fresh load.
