# GymTracker Backend API

Go REST API for GymTracker workout tracking application.

## Tech Stack

- **Language**: Go 1.21+
- **Router**: chi v5
- **Database**: PostgreSQL 15+
- **Driver**: pgx v5 (connection pooling)
- **Auth**: JWT with bcrypt password hashing
- **Migration**: golang-migrate

## Project Structure

```
backend/
├── cmd/
│   └── api/              # Application entrypoint
│       └── main.go
├── internal/
│   ├── api/              # HTTP handlers
│   │   ├── server.go     # Router setup
│   │   ├── auth.go       # Authentication handlers
│   │   ├── plans.go      # Plan CRUD handlers
│   │   ├── workouts.go   # Workout CRUD handlers
│   │   ├── exercises.go  # Exercise handlers
│   │   └── helpers.go    # Response helpers
│   ├── config/           # Configuration management
│   │   └── config.go
│   ├── database/         # Database connection
│   │   └── database.go
│   ├── middleware/       # HTTP middleware
│   │   └── auth.go       # JWT authentication
│   └── models/           # Data models
│       └── models.go
├── db/
│   ├── schema.sql        # Complete database schema
│   ├── seeds.sql         # Seed data (exercises)
│   └── migrations/       # Migration files
│       ├── 000001_init_schema.up.sql
│       └── 000001_init_schema.down.sql
└── go.mod

## Setup

### Prerequisites

- Go 1.21 or higher
- PostgreSQL 15 or higher
- golang-migrate CLI (for migrations)

### Installation

1. **Clone repository**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   go mod download
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start PostgreSQL** (using Docker):
   ```bash
   docker-compose up -d postgres
   ```

5. **Run migrations**:
   ```bash
   # Install golang-migrate
   go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest

   # Run migrations
   migrate -path db/migrations -database "postgres://gymtracker:password@localhost:5432/gymtracker?sslmode=disable" up
   ```

6. **Seed database** (optional):
   ```bash
   psql -U gymtracker -d gymtracker -f db/seeds.sql
   ```

7. **Run server**:
   ```bash
   go run cmd/api/main.go
   ```

   Server will start on `http://localhost:8080`

## API Endpoints

### Health Check

```
GET /health
```

### Authentication

```
POST /api/auth/register   # Create new account
POST /api/auth/login      # Login and get JWT tokens
POST /api/auth/refresh    # Refresh access token
```

### Protected Routes (require `Authorization: Bearer <token>`)

#### Users
```
GET  /api/users/me        # Get current user profile
```

#### Exercises
```
GET  /api/exercises                        # List all exercises (standard + user custom)
POST /api/exercises                        # Create custom exercise
```

#### Plans
```
GET    /api/plans                          # List user's plans
POST   /api/plans                          # Create new plan
GET    /api/plans/{id}                     # Get plan by ID
PUT    /api/plans/{id}                     # Update plan
DELETE /api/plans/{id}                     # Delete plan
```

#### Workouts
```
GET    /api/workouts                       # List user's workouts
                                           # Query params: ?start_date=X&end_date=Y
POST   /api/workouts                       # Create new workout
GET    /api/workouts/{id}                  # Get workout by ID
PUT    /api/workouts/{id}                  # Update workout
DELETE /api/workouts/{id}                  # Delete workout
```

#### Personal Records
```
GET  /api/personal-records                 # List user's PRs
GET  /api/personal-records/exercise/{id}   # Get PRs for specific exercise
```

## Database Schema

### Tables

- **users**: User accounts with authentication credentials
- **exercises**: Exercise library (standard + custom)
- **plans**: Workout plans
- **plan_exercises**: Exercises within a plan
- **workouts**: Completed workout sessions
- **workout_sets**: Individual sets logged during a workout
- **personal_records**: Personal records (max weight, reps, volume)
- **refresh_tokens**: JWT refresh token storage

See `db/schema.sql` for complete schema with indexes and constraints.

## Development

### Run tests

```bash
go test ./...
```

### Build binary

```bash
go build -o gymtracker-api cmd/api/main.go
```

### Run binary

```bash
./gymtracker-api
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `8080` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `ENVIRONMENT` | Environment (development/production) | `development` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `LOG_LEVEL` | Logging level | `info` |

## Authentication Flow

1. **Register**: `POST /api/auth/register` with email/password
2. **Login**: `POST /api/auth/login` returns `access_token` and `refresh_token`
3. **Authenticate**: Include `Authorization: Bearer <access_token>` header in requests
4. **Refresh**: Use `POST /api/auth/refresh` with refresh token when access token expires

**Access Token**: Expires in 1 hour
**Refresh Token**: Expires in 7 days

## Client-Generated IDs

The API accepts client-generated IDs for offline-first compatibility. Frontend generates IDs like `plan-{timestamp}` or `workout-{timestamp}` before syncing to the server.

## Offline Sync Strategy

1. Frontend creates workouts/plans with client-generated IDs
2. Operations are queued in IndexedDB sync queue
3. Frontend syncs to backend when online
4. Backend accepts IDs from client to avoid conflicts
5. Backend marks records as `synced: true`

## Production Deployment

See `../docs/deployment.md` for AWS Lightsail deployment instructions.

## License

Private - All Rights Reserved
