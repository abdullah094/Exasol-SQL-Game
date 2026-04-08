import json
import os

from fastapi import APIRouter, HTTPException

from backend.models.challenge import (
    Challenge,
    ChallengeSummary,
    SubmitRequest,
    SubmitResponse,
)
from backend.services.db import connection_manager
from backend.services.validator import validate_result

router = APIRouter(prefix="/api/challenges", tags=["challenges"])

CHALLENGES_DIR = os.path.join(os.path.dirname(__file__), "..", "challenges")

ALLOWED_PREFIXES = ("SELECT", "WITH")
DDL_PREFIXES = ("CREATE", "ALTER", "DROP")


def _load_challenge(challenge_id: str) -> Challenge:
    """Load a challenge JSON file by ID."""
    path = os.path.join(CHALLENGES_DIR, f"{challenge_id}.json")
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail=f"Challenge '{challenge_id}' not found")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return Challenge(**data)


def _list_all_challenges() -> list[Challenge]:
    """Load all challenge JSON files."""
    challenges = []
    if not os.path.exists(CHALLENGES_DIR):
        return challenges
    for filename in sorted(os.listdir(CHALLENGES_DIR)):
        if filename.endswith(".json"):
            path = os.path.join(CHALLENGES_DIR, filename)
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            challenges.append(Challenge(**data))
    return sorted(challenges, key=lambda c: (c.difficulty, c.order))


@router.get("", response_model=list[ChallengeSummary])
async def list_challenges() -> list[ChallengeSummary]:
    challenges = _list_all_challenges()
    return [
        ChallengeSummary(
            id=c.id,
            title=c.title,
            difficulty=c.difficulty,
            order=c.order,
            story_teaser=c.story[:120] + "..." if len(c.story) > 120 else c.story,
        )
        for c in challenges
    ]


@router.get("/{challenge_id}", response_model=Challenge)
async def get_challenge(challenge_id: str) -> Challenge:
    return _load_challenge(challenge_id)


@router.post("/{challenge_id}/submit", response_model=SubmitResponse)
async def submit_challenge(challenge_id: str, req: SubmitRequest) -> SubmitResponse:
    if not connection_manager.connected:
        raise HTTPException(status_code=400, detail="Not connected to Exasol")

    challenge = _load_challenge(challenge_id)

    # Check SQL safety
    sql_upper = req.sql.strip().upper()
    if challenge.allows_ddl:
        # Hard-level challenges: allow CREATE SCRIPT, etc.
        if not any(
            sql_upper.startswith(p) for p in (*ALLOWED_PREFIXES, *DDL_PREFIXES)
        ):
            raise HTTPException(
                status_code=400,
                detail="Only SELECT, WITH, CREATE, ALTER, DROP allowed for this challenge",
            )
    else:
        if not any(sql_upper.startswith(p) for p in ALLOWED_PREFIXES):
            raise HTTPException(
                status_code=400,
                detail="Only SELECT and WITH queries are allowed for this challenge",
            )

    try:
        result = connection_manager.execute(req.sql)
    except Exception as e:
        return SubmitResponse(
            passed=False,
            rule_results=[],
            error=str(e),
        )

    rule_results = validate_result(
        result["columns"], result["rows"], challenge.validation.rules
    )

    all_passed = all(r.passed for r in rule_results)

    return SubmitResponse(
        passed=all_passed,
        rule_results=rule_results,
        reward_text=challenge.reward_text if all_passed else None,
        columns=result["columns"],
        rows=result["rows"][:50],  # Cap rows in response
        row_count=result["row_count"],
    )
