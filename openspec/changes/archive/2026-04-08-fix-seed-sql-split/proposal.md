## Why

Dataset loading fails with `syntax error, unexpected '/', expecting ASSIGNMENT_OPERATOR_ or ':'` because the SQL statement splitter (`content.split(";")`) naively splits on all semicolons, including those inside SQL comments. Line 751 of `seed.sql` contains `-- Only uppercase letters shifted; spaces/punctuation unchanged.` — the `;` in the comment causes the ALIEN_TRANSMISSIONS INSERT to be cut in half, and the trailing fragment ` spaces/punctuation...` is sent as a standalone statement, producing the parse error.

## What Changes

- Remove the semicolon from the comment in `seed.sql` (immediate fix)
- Replace the naive `content.split(";")` in `dataset_loader.py` with a comment-aware SQL splitter that only splits on semicolons outside of `--` line comments and `'...'` string literals (defensive fix)

## Capabilities

### New Capabilities
- `sql-statement-splitter`: Comment-and-string-aware SQL statement splitting for dataset loading

### Modified Capabilities

## Impact

- **`backend/datasets/seed.sql`** — comment text change (no data change)
- **`backend/services/dataset_loader.py`** — replace `content.split(";")` with a smarter splitter
