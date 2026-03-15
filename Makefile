.PHONY: install lint fmt test test-ci dev run seed docker-up docker-down

install:
	pip install -r requirements.txt

lint:
	ruff check app tests

fmt:
	ruff format app tests

test:
	pytest

test-ci:
	pytest --maxfail=1 --disable-warnings -q

run:
	uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

dev: run

seed:
	python -m app.db.seed.seed_rbac

docker-up:
	docker-compose up --build

docker-down:
	docker-compose down -v
