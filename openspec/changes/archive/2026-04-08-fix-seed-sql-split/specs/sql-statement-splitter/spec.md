## ADDED Requirements

### Requirement: Split SQL on statement-terminating semicolons only
The dataset loader SHALL split SQL content into statements using only semicolons that are outside of line comments (`--`) and string literals (`'...'`). Semicolons inside comments or strings MUST NOT cause a split.

#### Scenario: Semicolon inside a line comment
- **WHEN** SQL content contains `-- some comment; more comment` followed by a real statement
- **THEN** the splitter does not split at the semicolon inside the comment, and the real statement is preserved intact

#### Scenario: Semicolon inside a string literal
- **WHEN** SQL content contains `'value; with semicolon'` inside an INSERT
- **THEN** the splitter does not split at the semicolon inside the string, and the INSERT is preserved as one statement

#### Scenario: Normal statement-terminating semicolons
- **WHEN** SQL content contains `CREATE TABLE ...; INSERT INTO ...;`
- **THEN** the splitter produces two separate statements

#### Scenario: Escaped quotes inside string literals
- **WHEN** SQL content contains `'it''s a value; here'` (escaped single quote)
- **THEN** the splitter treats the entire `'it''s a value; here'` as one string and does not split

### Requirement: Empty and comment-only fragments are discarded
The dataset loader SHALL discard any fragments that are empty or contain only whitespace and comments after splitting.

#### Scenario: Comment-only fragment between statements
- **WHEN** a split produces a fragment containing only `-- some comment`
- **THEN** the fragment is not executed as a statement
