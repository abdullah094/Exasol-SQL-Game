import os
import ssl
import tempfile
import time

import pyexasol


class ConnectionManager:
    """Manages a single PyExasol connection with TLS support."""

    SCHEMA = "SPACE_EXPLORER"
    QUERY_TIMEOUT = 30
    MAX_ROWS = 1000

    def __init__(self):
        self._conn: pyexasol.ExaConnection | None = None
        self._host: str | None = None
        self._port: int | None = None
        self._tls_cert_path: str | None = None

    @property
    def connected(self) -> bool:
        return self._conn is not None and self._conn.is_closed is False

    @property
    def host(self) -> str | None:
        return self._host

    @property
    def port(self) -> int | None:
        return self._port

    def connect(
        self,
        host: str,
        port: int,
        user: str,
        password: str,
        use_tls: bool = False,
        tls_cert_bytes: bytes | None = None,
        skip_tls_verify: bool = False,
    ) -> None:
        self.disconnect()

        kwargs: dict = {
            "dsn": f"{host}:{port}",
            "user": user,
            "password": password,
        }

        if use_tls:
            kwargs["encryption"] = True

            if skip_tls_verify:
                kwargs["websocket_sslopt"] = {
                    "cert_reqs": ssl.CERT_NONE,
                }
            elif tls_cert_bytes:
                tmp = tempfile.NamedTemporaryFile(
                    suffix=".pem", delete=False
                )
                tmp.write(tls_cert_bytes)
                tmp.close()
                self._tls_cert_path = tmp.name
                kwargs["websocket_sslopt"] = {
                    "ca_certs": self._tls_cert_path,
                }

        self._conn = pyexasol.connect(**kwargs)
        self._host = host
        self._port = port

        # Set query timeout
        self._conn.execute(
            f"ALTER SESSION SET QUERY_TIMEOUT = {self.QUERY_TIMEOUT}"
        )

    def disconnect(self) -> None:
        if self._conn is not None:
            try:
                self._conn.close()
            except Exception:
                pass
            self._conn = None

        if self._tls_cert_path and os.path.exists(self._tls_cert_path):
            os.unlink(self._tls_cert_path)
            self._tls_cert_path = None

        self._host = None
        self._port = None

    def execute(self, sql: str) -> dict:
        """Execute SQL and return columns + rows (capped at MAX_ROWS)."""
        if not self.connected:
            raise RuntimeError("Not connected to Exasol")

        start = time.perf_counter()
        stmt = self._conn.execute(sql)
        elapsed_ms = (time.perf_counter() - start) * 1000

        columns = list(stmt.columns())
        rows_raw = stmt.fetchmany(self.MAX_ROWS + 1)
        truncated = len(rows_raw) > self.MAX_ROWS
        rows = rows_raw[: self.MAX_ROWS]

        # Convert to serializable types
        serialized = []
        for row in rows:
            serialized.append([self._serialize(v) for v in row])

        return {
            "columns": columns,
            "rows": serialized,
            "row_count": len(serialized),
            "truncated": truncated,
            "execution_time_ms": round(elapsed_ms, 2),
        }

    def execute_raw(self, sql: str) -> None:
        """Execute SQL without returning results (DDL/DML)."""
        if not self.connected:
            raise RuntimeError("Not connected to Exasol")
        self._conn.execute(sql)

    def open_schema(self) -> None:
        """Open the SPACE_EXPLORER schema."""
        if not self.connected:
            raise RuntimeError("Not connected to Exasol")
        self._conn.execute(f"OPEN SCHEMA {self.SCHEMA}")

    def table_exists(self, table_name: str) -> bool:
        """Check if a table exists in the SPACE_EXPLORER schema."""
        if not self.connected:
            return False
        try:
            result = self._conn.execute(
                "SELECT COUNT(*) FROM SYS.EXA_ALL_TABLES "
                "WHERE TABLE_SCHEMA = {schema} AND TABLE_NAME = {table}",
                {"schema": self.SCHEMA, "table": table_name},
            )
            row = result.fetchone()
            return row[0] > 0
        except Exception:
            return False

    @staticmethod
    def _serialize(value):
        """Convert Exasol types to JSON-serializable Python types."""
        if value is None:
            return None
        if isinstance(value, (int, float, str, bool)):
            return value
        return str(value)


# Singleton instance
connection_manager = ConnectionManager()
