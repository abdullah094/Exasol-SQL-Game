from pydantic import BaseModel


class ValidationRule(BaseModel):
    type: str
    columns: list[str] | None = None
    column: str | None = None
    direction: str | None = None
    row: int | None = None
    value: str | float | int | bool | None = None
    min: int | None = None
    max: int | None = None
    exact: int | None = None
    count: int | None = None
    func: str | None = None
    expected: float | int | str | None = None


class Validation(BaseModel):
    rules: list[ValidationRule]


class Challenge(BaseModel):
    id: str
    title: str
    difficulty: str
    order: int
    story: str
    objective: str
    hints: list[str]
    tables_used: list[str]
    allows_ddl: bool = False
    validation: Validation
    solution: str
    reward_text: str


class ChallengeSummary(BaseModel):
    id: str
    title: str
    difficulty: str
    order: int
    story_teaser: str


class SubmitRequest(BaseModel):
    sql: str


class RuleResult(BaseModel):
    rule_type: str
    passed: bool
    message: str


class SubmitResponse(BaseModel):
    passed: bool
    rule_results: list[RuleResult]
    reward_text: str | None = None
    columns: list[str] | None = None
    rows: list[list] | None = None
    row_count: int | None = None
    error: str | None = None
