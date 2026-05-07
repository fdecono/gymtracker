-- GymTracker PostgreSQL Schema
-- Designed to match IndexedDB schema from frontend
-- Uses UUIDs for client-generated IDs (offline-first compatibility)

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (authentication & profile)
CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Exercises table (exercise library)
CREATE TABLE exercises (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    muscle_group VARCHAR(100) NOT NULL,
    equipment VARCHAR(100),
    is_custom BOOLEAN NOT NULL DEFAULT false,
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_exercises_muscle_group ON exercises(muscle_group);
CREATE INDEX idx_exercises_user_id ON exercises(user_id);
CREATE INDEX idx_exercises_name ON exercises(name);

-- Plans table (workout plans)
CREATE TABLE plans (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_plans_user_id ON plans(user_id);
CREATE INDEX idx_plans_is_active ON plans(is_active);
CREATE INDEX idx_plans_created_at ON plans(created_at);

-- Plan exercises (exercises within a plan)
CREATE TABLE plan_exercises (
    id VARCHAR(255) PRIMARY KEY,
    plan_id VARCHAR(255) NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    exercise_id VARCHAR(255) NOT NULL,
    exercise_name VARCHAR(255) NOT NULL,
    order_index INTEGER NOT NULL,
    target_sets INTEGER NOT NULL,
    target_reps VARCHAR(50) NOT NULL, -- e.g., "8-12" or "10"
    target_weight DECIMAL(6,2),
    notes TEXT
);

CREATE INDEX idx_plan_exercises_plan_id ON plan_exercises(plan_id);
CREATE INDEX idx_plan_exercises_order ON plan_exercises(plan_id, order_index);

-- Workouts table (completed workouts)
CREATE TABLE workouts (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id VARCHAR(255) REFERENCES plans(id) ON DELETE SET NULL,
    plan_name VARCHAR(255),
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    duration_seconds INTEGER,
    notes TEXT,
    synced BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workouts_user_id ON workouts(user_id);
CREATE INDEX idx_workouts_started_at ON workouts(started_at DESC);
CREATE INDEX idx_workouts_plan_id ON workouts(plan_id);
CREATE INDEX idx_workouts_synced ON workouts(synced);
CREATE INDEX idx_workouts_user_date ON workouts(user_id, started_at DESC);

-- Workout sets (individual sets within a workout)
CREATE TABLE workout_sets (
    id VARCHAR(255) PRIMARY KEY,
    workout_id VARCHAR(255) NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id VARCHAR(255) NOT NULL,
    exercise_name VARCHAR(255) NOT NULL,
    order_index INTEGER NOT NULL,
    reps INTEGER NOT NULL,
    weight DECIMAL(6,2),
    rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10), -- Rate of Perceived Exertion
    is_warmup BOOLEAN NOT NULL DEFAULT false,
    notes TEXT
);

CREATE INDEX idx_workout_sets_workout_id ON workout_sets(workout_id);
CREATE INDEX idx_workout_sets_exercise_id ON workout_sets(exercise_id);
CREATE INDEX idx_workout_sets_order ON workout_sets(workout_id, order_index);

-- Personal records (PR tracking)
CREATE TABLE personal_records (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id VARCHAR(255) NOT NULL,
    exercise_name VARCHAR(255) NOT NULL,
    record_type VARCHAR(50) NOT NULL CHECK (record_type IN ('max-weight', 'max-reps', 'max-volume')),
    value DECIMAL(10,2) NOT NULL,
    workout_id VARCHAR(255) REFERENCES workouts(id) ON DELETE SET NULL,
    achieved_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_personal_records_user_id ON personal_records(user_id);
CREATE INDEX idx_personal_records_exercise_id ON personal_records(exercise_id);
CREATE INDEX idx_personal_records_achieved_at ON personal_records(achieved_at DESC);
CREATE INDEX idx_personal_records_user_exercise ON personal_records(user_id, exercise_id, record_type);

-- Refresh tokens (JWT refresh token management)
CREATE TABLE refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_plans_updated_at BEFORE UPDATE ON plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE users IS 'User accounts with authentication credentials';
COMMENT ON TABLE exercises IS 'Exercise library (standard + custom user exercises)';
COMMENT ON TABLE plans IS 'Workout plans created by users or coaches';
COMMENT ON TABLE plan_exercises IS 'Exercises within a workout plan with target sets/reps/weight';
COMMENT ON TABLE workouts IS 'Completed workout sessions';
COMMENT ON TABLE workout_sets IS 'Individual sets logged during a workout';
COMMENT ON TABLE personal_records IS 'Personal records (PRs) by exercise and record type';
COMMENT ON TABLE refresh_tokens IS 'JWT refresh tokens for session management';
