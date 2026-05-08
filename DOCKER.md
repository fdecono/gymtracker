# Docker Setup

This document explains how to run GymTracker using Docker.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

## Quick Start

1. **Clone the repository and navigate to the project root**:
   ```bash
   cd gymtracker
   ```

2. **Create environment file** (optional):
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Build and start all services**:
   ```bash
   docker-compose up --build
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - Database: localhost:5432

## Services

### PostgreSQL Database
- **Image**: postgres:15-alpine
- **Port**: 5432
- **Credentials**: See `.env` file or docker-compose.yml defaults
- **Data**: Persisted in named volume `postgres_data`
- **Initialization**: Automatically runs schema.sql and seeds.sql on first start

### Go API Backend
- **Port**: 8080
- **Health Check**: `/health` endpoint
- **Environment Variables**:
  - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
  - `JWT_SECRET`
  - `CORS_ALLOWED_ORIGINS`

### Next.js Frontend
- **Port**: 3000
- **PWA**: Service worker enabled in production
- **Environment Variables**:
  - `NEXT_PUBLIC_API_URL`: Backend API URL

## Docker Commands

### Start services (detached mode):
```bash
docker-compose up -d
```

### View logs:
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Stop services:
```bash
docker-compose down
```

### Stop and remove volumes (⚠️ deletes all data):
```bash
docker-compose down -v
```

### Rebuild after code changes:
```bash
docker-compose up --build
```

### Access service shell:
```bash
# Backend container
docker exec -it gymtracker-api sh

# Frontend container
docker exec -it gymtracker-frontend sh

# Database
docker exec -it gymtracker-postgres psql -U gymtracker -d gymtracker
```

## Development vs Production

### Development
For local development, use the native dev servers:
- Backend: `cd backend && make run`
- Frontend: `cd frontend && npm run dev`

### Production
For production deployment:
1. Set strong passwords and secrets in `.env`
2. Update `CORS_ALLOWED_ORIGINS` to your frontend domain
3. Update `NEXT_PUBLIC_API_URL` to your API domain
4. Consider using a reverse proxy (nginx/Traefik) for SSL termination

## Troubleshooting

### Database connection errors
Ensure PostgreSQL is healthy:
```bash
docker-compose ps
docker exec -it gymtracker-postgres pg_isready -U gymtracker
```

### Frontend can't reach API
1. Check API is running: `curl http://localhost:8080/health`
2. Verify `NEXT_PUBLIC_API_URL` environment variable
3. Check CORS settings in API

### Port conflicts
If ports 3000, 8080, or 5432 are in use, edit `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Change external port
```

## Architecture

```
┌─────────────────┐
│   Frontend      │  Port 3000
│   (Next.js)     │
└────────┬────────┘
         │
         │ HTTP API calls
         │
┌────────▼────────┐
│   Backend       │  Port 8080
│   (Go API)      │
└────────┬────────┘
         │
         │ SQL
         │
┌────────▼────────┐
│   PostgreSQL    │  Port 5432
│   (Database)    │
└─────────────────┘
```

## Next Steps

After running with Docker:
- AWS Lightsail deployment (see deployment docs)
- Set up CI/CD pipeline
- Configure backups for production database
