from backend.models.challenge import RuleResult, ValidationRule


def validate_result(
    columns: list[str], rows: list[list], rules: list[ValidationRule]
) -> list[RuleResult]:
    """Validate query results against a list of rules."""
    results = []
    for rule in rules:
        result = _apply_rule(columns, rows, rule)
        results.append(result)
    return results


def _apply_rule(
    columns: list[str], rows: list[list], rule: ValidationRule
) -> RuleResult:
    """Apply a single validation rule."""
    upper_cols = [c.upper() for c in columns]

    match rule.type:
        case "columns_present":
            return _check_columns_present(upper_cols, rule)
        case "no_column":
            return _check_no_column(upper_cols, rule)
        case "row_count":
            return _check_row_count(rows, rule)
        case "order_check":
            return _check_order(columns, rows, rule)
        case "value_at":
            return _check_value_at(columns, rows, rule)
        case "value_in_column":
            return _check_value_in_column(columns, rows, rule)
        case "distinct_count":
            return _check_distinct_count(columns, rows, rule)
        case "aggregate_check":
            return _check_aggregate(columns, rows, rule)
        case _:
            return RuleResult(
                rule_type=rule.type,
                passed=False,
                message=f"Unknown rule type: {rule.type}",
            )


def _check_columns_present(
    upper_cols: list[str], rule: ValidationRule
) -> RuleResult:
    missing = [c for c in rule.columns if c.upper() not in upper_cols]
    if missing:
        return RuleResult(
            rule_type="columns_present",
            passed=False,
            message=f"Missing columns: {', '.join(missing)}",
        )
    return RuleResult(
        rule_type="columns_present",
        passed=True,
        message="All required columns present",
    )


def _check_no_column(
    upper_cols: list[str], rule: ValidationRule
) -> RuleResult:
    found = [c for c in rule.columns if c.upper() in upper_cols]
    if found:
        return RuleResult(
            rule_type="no_column",
            passed=False,
            message=f"Unexpected columns found: {', '.join(found)}",
        )
    return RuleResult(
        rule_type="no_column",
        passed=True,
        message="Excluded columns correctly absent",
    )


def _check_row_count(rows: list[list], rule: ValidationRule) -> RuleResult:
    count = len(rows)
    if rule.exact is not None and count != rule.exact:
        return RuleResult(
            rule_type="row_count",
            passed=False,
            message=f"Expected exactly {rule.exact} rows, got {count}",
        )
    if rule.min is not None and count < rule.min:
        return RuleResult(
            rule_type="row_count",
            passed=False,
            message=f"Expected at least {rule.min} rows, got {count}",
        )
    if rule.max is not None and count > rule.max:
        return RuleResult(
            rule_type="row_count",
            passed=False,
            message=f"Expected at most {rule.max} rows, got {count}",
        )
    return RuleResult(
        rule_type="row_count",
        passed=True,
        message=f"Row count correct: {count}",
    )


def _col_index(columns: list[str], col_name: str) -> int | None:
    upper = col_name.upper()
    for i, c in enumerate(columns):
        if c.upper() == upper:
            return i
    return None


def _check_order(
    columns: list[str], rows: list[list], rule: ValidationRule
) -> RuleResult:
    idx = _col_index(columns, rule.column)
    if idx is None:
        return RuleResult(
            rule_type="order_check",
            passed=False,
            message=f"Column '{rule.column}' not found",
        )
    if len(rows) < 2:
        return RuleResult(
            rule_type="order_check",
            passed=True,
            message="Too few rows to check order, considered correct",
        )

    values = [row[idx] for row in rows if row[idx] is not None]
    asc = rule.direction.upper() == "ASC"
    for i in range(1, len(values)):
        if asc and values[i] < values[i - 1]:
            return RuleResult(
                rule_type="order_check",
                passed=False,
                message=f"Column '{rule.column}' not sorted ASC at row {i}",
            )
        if not asc and values[i] > values[i - 1]:
            return RuleResult(
                rule_type="order_check",
                passed=False,
                message=f"Column '{rule.column}' not sorted DESC at row {i}",
            )
    return RuleResult(
        rule_type="order_check",
        passed=True,
        message=f"Column '{rule.column}' correctly sorted {rule.direction}",
    )


def _check_value_at(
    columns: list[str], rows: list[list], rule: ValidationRule
) -> RuleResult:
    idx = _col_index(columns, rule.column)
    if idx is None:
        return RuleResult(
            rule_type="value_at",
            passed=False,
            message=f"Column '{rule.column}' not found",
        )
    if rule.row >= len(rows):
        return RuleResult(
            rule_type="value_at",
            passed=False,
            message=f"Row {rule.row} out of range (got {len(rows)} rows)",
        )
    actual = rows[rule.row][idx]
    expected = rule.value
    if str(actual).strip() == str(expected).strip():
        return RuleResult(
            rule_type="value_at",
            passed=True,
            message=f"Value at row {rule.row}, column '{rule.column}' is correct",
        )
    return RuleResult(
        rule_type="value_at",
        passed=False,
        message=f"Expected '{expected}' at row {rule.row}, column '{rule.column}', got '{actual}'",
    )


def _check_value_in_column(
    columns: list[str], rows: list[list], rule: ValidationRule
) -> RuleResult:
    idx = _col_index(columns, rule.column)
    if idx is None:
        return RuleResult(
            rule_type="value_in_column",
            passed=False,
            message=f"Column '{rule.column}' not found",
        )
    values = [str(row[idx]).strip() for row in rows if row[idx] is not None]
    if str(rule.value).strip() in values:
        return RuleResult(
            rule_type="value_in_column",
            passed=True,
            message=f"Found '{rule.value}' in column '{rule.column}'",
        )
    return RuleResult(
        rule_type="value_in_column",
        passed=False,
        message=f"Value '{rule.value}' not found in column '{rule.column}'",
    )


def _check_distinct_count(
    columns: list[str], rows: list[list], rule: ValidationRule
) -> RuleResult:
    idx = _col_index(columns, rule.column)
    if idx is None:
        return RuleResult(
            rule_type="distinct_count",
            passed=False,
            message=f"Column '{rule.column}' not found",
        )
    distinct = len(set(str(row[idx]) for row in rows))
    if distinct == rule.count:
        return RuleResult(
            rule_type="distinct_count",
            passed=True,
            message=f"Distinct count correct: {distinct}",
        )
    return RuleResult(
        rule_type="distinct_count",
        passed=False,
        message=f"Expected {rule.count} distinct values, got {distinct}",
    )


def _check_aggregate(
    columns: list[str], rows: list[list], rule: ValidationRule
) -> RuleResult:
    idx = _col_index(columns, rule.column)
    if idx is None:
        return RuleResult(
            rule_type="aggregate_check",
            passed=False,
            message=f"Column '{rule.column}' not found",
        )
    values = [row[idx] for row in rows if row[idx] is not None]
    try:
        numeric = [float(v) for v in values]
    except (ValueError, TypeError):
        return RuleResult(
            rule_type="aggregate_check",
            passed=False,
            message=f"Column '{rule.column}' contains non-numeric values",
        )

    func = rule.func.upper()
    if func == "SUM":
        actual = sum(numeric)
    elif func == "AVG":
        actual = sum(numeric) / len(numeric) if numeric else 0
    elif func == "MIN":
        actual = min(numeric) if numeric else 0
    elif func == "MAX":
        actual = max(numeric) if numeric else 0
    elif func == "COUNT":
        actual = len(numeric)
    else:
        return RuleResult(
            rule_type="aggregate_check",
            passed=False,
            message=f"Unknown aggregate function: {func}",
        )

    expected = float(rule.expected)
    if abs(actual - expected) < 0.01:
        return RuleResult(
            rule_type="aggregate_check",
            passed=True,
            message=f"{func} of '{rule.column}' is correct: {actual}",
        )
    return RuleResult(
        rule_type="aggregate_check",
        passed=False,
        message=f"Expected {func}={expected}, got {actual}",
    )
