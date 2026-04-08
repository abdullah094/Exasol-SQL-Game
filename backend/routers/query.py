from fastapi import APIRouter, HTTPException

from backend.models.query import QueryRequest, QueryResponse
from backend.services.db import connection_manager

router = APIRouter(prefix="/api", tags=["query"])

ALLOWED_PREFIXES = ("SELECT", "WITH")


@router.post("/query", response_model=QueryResponse)
async def execute_query(req: QueryRequest) -> QueryResponse:
    if not connection_manager.connected:
        raise HTTPException(status_code=400, detail="Not connected to Exasol")

    sql_upper = req.sql.strip().upper()
    if not any(sql_upper.startswith(p) for p in ALLOWED_PREFIXES):
        raise HTTPException(
            status_code=400,
            detail="Only SELECT and WITH queries are allowed in free-run mode",
        )

    try:
        result = connection_manager.execute(req.sql)
        return QueryResponse(**result)
    except Exception as e:
        return QueryResponse(
            columns=[],
            rows=[],
            row_count=0,
            truncated=False,
            execution_time_ms=0,
            error=str(e),
        )
