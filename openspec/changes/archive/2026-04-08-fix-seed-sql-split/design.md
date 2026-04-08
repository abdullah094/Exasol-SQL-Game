## Context

`dataset_loader.py` splits SQL files using `content.split(";")`, which breaks on any semicolon — including those inside `--` comments and potentially inside string literals. The seed.sql has a comment with a semicolon on line 751 that triggers this bug. The current SQL files don't contain semicolons in string literals, but a defensive splitter prevents future breakage.

## Goals / Non-Goals

**Goals:**
- Fix the immediate dataset loading failure
- Make the splitter resilient to semicolons inside comments and string literals

**Non-Goals:**
- Supporting multi-statement scripting blocks (`CREATE SCRIPT ... END;`)
- Supporting `/* block comments */` (not used in our SQL files)
- General-purpose SQL parser

## Decisions

### 1. Character-by-character state machine splitter

Walk each character tracking two states: inside a `'...'` string literal, or after `--` (rest of line is comment). Only split on `;` when in neither state. This is ~15 lines and handles all cases in our SQL files.

**Alternative considered**: Regex-based approach — rejected because regex for nested quoting (escaped quotes `''` inside strings) gets ugly fast. A simple loop is clearer.

### 2. Also fix the comment in seed.sql

Even though the splitter fix would handle it, remove the semicolon from the comment anyway. Keeps the SQL files clean and independently executable in other tools.

## Risks / Trade-offs

- **[Scope]** The splitter doesn't handle `/* */` block comments → Acceptable since our SQL files only use `--` line comments.
- **[Edge case]** Escaped quotes `''` inside strings could confuse a naive parser → The state machine handles this correctly because `''` transitions out and immediately back into string state.
