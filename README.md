# Exasol Space Explorer

An interactive SQL learning game that teaches the Exasol SQL dialect through space-themed story-driven challenges.

You play as a **Data Navigator** aboard the starship *Exasolia*, completing 15 missions across 3 difficulty levels — from basic SELECT queries to Python UDFs and window functions.

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm
- **Exasol database** — one of:
  - [Docker DB](https://docs.exasol.com/db/latest/get_started/docker.htm) (recommended for local dev)
  - [Exasol SaaS](https://cloud.exasol.com/)
  - [Exasol Personal](https://docs.exasol.com/db/latest/get_started/personal.htm)

## Quick Start

### 1. Install dependencies

```bash
# Backend
pip install -r backend/requirements.txt

# Frontend
cd frontend
npm install
cd ..
```

### 2. Start Exasol

If using Docker:

```bash
docker run --name exasoldb -p 8563:8563 -p 2580:2580 --privileged exasol/docker-db:latest
```

### 3. Start the app

In two terminal windows:

```bash
# Terminal 1 — Backend
python run.py

# Terminal 2 — Frontend
cd frontend
npm run dev
```

### 4. Play

1. Open **http://localhost:5173**
2. Enter your Exasol connection details (default: `localhost:8563`, user `sys`)
3. Click **Load Datasets** to populate the space-themed tables
4. Start completing missions!

## Difficulty Levels

| Level | Missions | Topics |
|-------|----------|--------|
| **Easy** | 5 | SELECT, WHERE, JOIN, GROUP BY, ORDER BY, LIMIT |
| **Medium** | 5 | REGEXP, LISTAGG, EDIT_DISTANCE, CTEs, MERGE |
| **Hard** | 5 | Window functions, Python UDFs, PERCENTILE_CONT, STDDEV |

Complete all 5 missions in a level to unlock the next.

## Dataset

Six space-themed tables in the `SPACE_EXPLORER` schema:

- `STAR_SYSTEMS` — 60 star systems with coordinates and types
- `PLANETS` — 150 planets with atmospheres and resources
- `CREW_MEMBERS` — 80 crew across 5 species and 5 ships
- `CARGO_MANIFESTS` — 300 cargo shipments between systems
- `TRADE_ROUTES` — 120 trade routes with danger levels
- `ALIEN_TRANSMISSIONS` — 100 encoded alien messages

## Tech Stack

- **Backend**: FastAPI + PyExasol
- **Frontend**: React + TypeScript + Vite + CodeMirror 6
- **State**: Zustand with localStorage persistence
