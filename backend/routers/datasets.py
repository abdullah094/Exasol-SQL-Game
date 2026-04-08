from fastapi import APIRouter, HTTPException

from backend.services.dataset_loader import check_datasets_loaded, load_datasets
from backend.services.db import connection_manager

router = APIRouter(prefix="/api/datasets", tags=["datasets"])


@router.post("/load")
async def load() -> dict:
    if not connection_manager.connected:
        raise HTTPException(status_code=400, detail="Not connected to Exasol")

    try:
        result = load_datasets()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status")
async def dataset_status() -> dict:
    if not connection_manager.connected:
        raise HTTPException(status_code=400, detail="Not connected to Exasol")

    return check_datasets_loaded()
