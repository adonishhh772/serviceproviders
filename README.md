# Service Providers API

A modular FastAPI backend for a unified home services marketplace dashboard. It supports RBAC-controlled admin and provider flows, async PostgreSQL persistence, structured logging, audit trails, and notification scaffolding to accelerate production-readiness.

## Prerequisites
- Python 3.11+
- PostgreSQL 15+
- [pipx](https://pypa.github.io/pipx/) or pip for installing dependencies
- Optional: Docker / Docker Compose for local containers

## Quick Start
```bash
cp .env.example .env
make install
alembic upgrade head
make seed
make run
```
The API becomes available at `http://localhost:8000` and health endpoints at `/healthz`, `/readyz`, `/livez`.

## Key Features
- FastAPI with async SQLAlchemy + Alembic migrations
- Modular service/repository layers enforcing clean architecture
- JWT auth with RBAC, provider onboarding, service catalog, jobs & quotes
- In-app notifications, audit logs, and request ID middleware
- Structured Loguru logging wired with global exception handlers
- Background worker stub (`python -m app.workers.tasks`) for future async delivery

## Useful Commands
| Command | Description |
| --- | --- |
| `make install` | Install Python dependencies |
| `make run` | Run FastAPI with reload |
| `make seed` | Seed RBAC roles, permissions, and service categories |
| `make test` | Run pytest suite |
| `make docker-up` | Start API + Postgres via Docker Compose |
| `make docker-down` | Stop Compose stack |

## Docker Compose
`docker-compose.yml` provisions:
- `db`: PostgreSQL with persistent volume
- `api`: FastAPI app with reload, request IDs, and structured logs
- `worker`: Background worker stub ready for async notification/email tasks

Start everything:
```bash
make docker-up
```
Apply migrations inside the `api` container:
```bash
docker-compose exec api alembic upgrade head
```

## Tests & CI Guidance
- `make test` runs the default pytest targets
- `make test-ci` provides a quiet, fail-fast variant suitable for CI pipelines
- Tests rely on FastAPI dependency overrides, so no real database is required

## Observability & Operations
- Request IDs attached via middleware and emitted in logs / responses
- `/healthz`, `/readyz`, `/livez` endpoints for platform probes
- Centralized exception handlers standardize JSON error responses
- Audit logs capture key actions (auth, RBAC, provider/service/job/quote events)

## Seeding & Admin Access
`make seed` seeds base roles, permissions, and service categories. You can then register an admin user manually and assign elevated roles via the RBAC endpoints.

## Worker Tasks
Background worker scaffolding exists in `app/workers/tasks.py`. Attach Celery/RQ/Arq later by invoking these helpers and extending the worker entrypoint.
