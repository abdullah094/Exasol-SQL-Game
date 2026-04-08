## 1. Make schema.sql idempotent

- [x] 1.1 Change all 6 `CREATE TABLE` statements in `backend/datasets/schema.sql` to `CREATE OR REPLACE TABLE`

## 2. Verification

- [x] 2.1 Test: load datasets twice in a row without errors
