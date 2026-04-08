## 1. Fix the seed data

- [x] 1.1 Remove the semicolon from the comment on line 751 of `backend/datasets/seed.sql`

## 2. Improve the SQL splitter

- [x] 2.1 Add a `split_sql_statements(content: str) -> list[str]` function to `backend/services/dataset_loader.py` that splits on `;` only outside `--` comments and `'...'` string literals
- [x] 2.2 Discard empty/comment-only fragments in the splitter
- [x] 2.3 Replace `content.split(";")` in `load_datasets()` with the new `split_sql_statements()` call

## 3. Verification

- [x] 3.1 Test dataset loading end-to-end on a connected Exasol instance
