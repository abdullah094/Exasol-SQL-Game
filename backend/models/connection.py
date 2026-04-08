from pydantic import BaseModel


class ConnectRequest(BaseModel):
    host: str
    port: int = 8563
    user: str
    password: str
    use_tls: bool = False


class ConnectionStatus(BaseModel):
    connected: bool
    host: str | None = None
    port: int | None = None
    schema_name: str | None = None
