.PHONY: help run build test clean db-up db-down db-reset migrate-up migrate-down seed

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

run: ## Run the API server
	@echo "Starting API server..."
	@go run cmd/api/main.go

build: ## Build the API binary
	@echo "Building API binary..."
	@go build -o bin/gymtracker-api cmd/api/main.go
	@echo "Binary created at bin/gymtracker-api"

test: ## Run tests
	@echo "Running tests..."
	@go test -v ./...

clean: ## Clean build artifacts
	@echo "Cleaning..."
	@rm -rf bin/
	@go clean

db-up: ## Start PostgreSQL in Docker
	@echo "Starting PostgreSQL..."
	@docker-compose up -d postgres
	@echo "Waiting for PostgreSQL to be ready..."
	@sleep 3
	@docker-compose exec postgres pg_isready -U gymtracker || sleep 5

db-down: ## Stop PostgreSQL
	@echo "Stopping PostgreSQL..."
	@docker-compose down

db-reset: ## Reset database (destroy and recreate)
	@echo "Resetting database..."
	@docker-compose down -v
	@docker-compose up -d postgres
	@sleep 5

migrate-up: ## Run database migrations
	@echo "Running migrations..."
	@migrate -path db/migrations -database "postgres://gymtracker:password@localhost:5432/gymtracker?sslmode=disable" up

migrate-down: ## Rollback database migrations
	@echo "Rolling back migrations..."
	@migrate -path db/migrations -database "postgres://gymtracker:password@localhost:5432/gymtracker?sslmode=disable" down

seed: ## Seed database with sample data
	@echo "Seeding database..."
	@docker-compose exec -T postgres psql -U gymtracker -d gymtracker < db/seeds.sql
	@echo "Database seeded successfully"

dev: db-up migrate-up seed run ## Start development environment (DB + API)
