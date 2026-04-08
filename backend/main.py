from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routers import challenges, connection, datasets, query
from backend.services.db import connection_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    connection_manager.disconnect()


app = FastAPI(
    title="Exasol Space Explorer",
    description="Learn Exasol SQL through space-themed challenges",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(connection.router)
app.include_router(datasets.router)
app.include_router(challenges.router)
app.include_router(query.router)
