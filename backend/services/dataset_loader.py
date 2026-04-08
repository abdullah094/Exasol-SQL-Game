import os
import re

from backend.services.db import connection_manager

DATASETS_DIR = os.path.join(os.path.dirname(__file__), "..", "datasets")

# Matches comment-only lines (with optional whitespace)
_COMMENT_ONLY_RE = re.compile(r"^(\s*--.*|\s*)$", re.MULTILINE)


def split_sql_statements(content: str) -> list[str]:
    """Split SQL on `;` only when outside line comments and string literals."""
    statements: list[str] = []
    current: list[str] = []
    in_string = False
    in_comment = False
    i = 0

    while i < len(content):
        ch = content[i]

        if ch == "\n":
            in_comment = False
            current.append(ch)
        elif in_comment:
            current.append(ch)
        elif in_string:
            current.append(ch)
            if ch == "'":
                in_string = False
        elif ch == "-" and i + 1 < len(content) and content[i + 1] == "-":
            in_comment = True
            current.append(ch)
        elif ch == "'":
            in_string = True
            current.append(ch)
        elif ch == ";":
            stmt = "".join(current).strip()
            if stmt and not _COMMENT_ONLY_RE.fullmatch(stmt):
                statements.append(stmt)
            current = []
        else:
            current.append(ch)

        i += 1

    # Handle trailing content after last semicolon
    stmt = "".join(current).strip()
    if stmt and not _COMMENT_ONLY_RE.fullmatch(stmt):
        statements.append(stmt)

    return statements


def load_datasets() -> dict:
    """Execute schema.sql then seed.sql to create and populate tables."""
    if not connection_manager.connected:
        raise RuntimeError("Not connected to Exasol")

    schema_path = os.path.join(DATASETS_DIR, "schema.sql")
    seed_path = os.path.join(DATASETS_DIR, "seed.sql")

    results = {"schema_statements": 0, "seed_statements": 0, "errors": []}

    for label, path in [("schema", schema_path), ("seed", seed_path)]:
        if not os.path.exists(path):
            results["errors"].append(f"{label}.sql not found at {path}")
            continue

        with open(path, "r", encoding="utf-8") as f:
            content = f.read()

        statements = split_sql_statements(content)

        for stmt in statements:
            try:
                connection_manager.execute_raw(stmt)
                results[f"{label}_statements"] += 1
            except Exception as e:
                results["errors"].append(f"{label}: {str(e)[:200]}")

    # Open the schema for subsequent queries
    try:
        connection_manager.open_schema()
    except Exception as e:
        results["errors"].append(f"open_schema: {str(e)[:200]}")

    return results


def check_datasets_loaded() -> dict:
    """Check if the space explorer tables exist."""
    tables = [
        "STAR_SYSTEMS",
        "PLANETS",
        "CREW_MEMBERS",
        "CARGO_MANIFESTS",
        "TRADE_ROUTES",
        "ALIEN_TRANSMISSIONS",
    ]
    status = {}
    for table in tables:
        status[table] = connection_manager.table_exists(table)

    all_loaded = all(status.values())
    return {"loaded": all_loaded, "tables": status}
