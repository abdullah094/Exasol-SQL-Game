from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from backend.models.connection import ConnectionStatus
from backend.services.db import connection_manager

router = APIRouter(prefix="/api", tags=["connection"])


@router.post("/connect")
async def connect(
    host: str = Form(...),
    port: int = Form(8563),
    user: str = Form(...),
    password: str = Form(...),
    use_tls: bool = Form(False),
    skip_tls_verify: bool = Form(False),
    tls_cert: UploadFile | None = File(None),
) -> ConnectionStatus:
    tls_cert_bytes = None
    if tls_cert and use_tls:
        tls_cert_bytes = await tls_cert.read()

    try:
        connection_manager.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            use_tls=use_tls,
            tls_cert_bytes=tls_cert_bytes,
            skip_tls_verify=skip_tls_verify,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    return ConnectionStatus(
        connected=True,
        host=host,
        port=port,
        schema_name=connection_manager.SCHEMA,
    )


@router.delete("/disconnect")
async def disconnect() -> ConnectionStatus:
    connection_manager.disconnect()
    return ConnectionStatus(connected=False)


@router.get("/status")
async def status() -> ConnectionStatus:
    if connection_manager.connected:
        return ConnectionStatus(
            connected=True,
            host=connection_manager.host,
            port=connection_manager.port,
            schema_name=connection_manager.SCHEMA,
        )
    return ConnectionStatus(connected=False)
