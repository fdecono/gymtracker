package models

import "time"

// User represents a user account
type User struct {
	ID           string     `json:"id"`
	Email        string     `json:"email"`
	PasswordHash string     `json:"-"` // Never expose password hash
	FullName     string     `json:"full_name,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
	LastLoginAt  *time.Time `json:"last_login_at,omitempty"`
	IsActive     bool       `json:"is_active"`
}

// Exercise represents an exercise in the library
type Exercise struct {
	ID          string     `json:"id"`
	Name        string     `json:"name"`
	Description *string    `json:"description,omitempty"`
	MuscleGroup string     `json:"muscle_group"`
	Equipment   *string    `json:"equipment,omitempty"`
	IsCustom    bool       `json:"is_custom"`
	UserID      *string    `json:"user_id,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
}

// Plan represents a workout plan
type Plan struct {
	ID          string          `json:"id"`
	UserID      string          `json:"user_id"`
	Name        string          `json:"name"`
	Description string          `json:"description,omitempty"`
	IsActive    bool            `json:"is_active"`
	Exercises   []PlanExercise  `json:"exercises"`
	CreatedAt   time.Time       `json:"created_at"`
	UpdatedAt   time.Time       `json:"updated_at"`
}

// PlanExercise represents an exercise within a plan
type PlanExercise struct {
	ID           string   `json:"id"`
	PlanID       string   `json:"plan_id"`
	ExerciseID   string   `json:"exercise_id"`
	ExerciseName string   `json:"exercise_name"`
	OrderIndex   int      `json:"order_index"`
	TargetSets   int      `json:"target_sets"`
	TargetReps   string   `json:"target_reps"`
	TargetWeight *float64 `json:"target_weight,omitempty"`
	Notes        *string  `json:"notes,omitempty"`
}

// Workout represents a completed workout session
type Workout struct {
	ID              string       `json:"id"`
	UserID          string       `json:"user_id"`
	PlanID          *string      `json:"plan_id,omitempty"`
	PlanName        *string      `json:"plan_name,omitempty"`
	StartedAt       time.Time    `json:"started_at"`
	CompletedAt     *time.Time   `json:"completed_at,omitempty"`
	DurationSeconds *int         `json:"duration_seconds,omitempty"`
	Notes           *string      `json:"notes,omitempty"`
	Sets            []WorkoutSet `json:"sets"`
	Synced          bool         `json:"synced"`
	CreatedAt       time.Time    `json:"created_at"`
}

// WorkoutSet represents a set within a workout
type WorkoutSet struct {
	ID           string   `json:"id"`
	WorkoutID    string   `json:"workout_id"`
	ExerciseID   string   `json:"exercise_id"`
	ExerciseName string   `json:"exercise_name"`
	OrderIndex   int      `json:"order_index"`
	Reps         int      `json:"reps"`
	Weight       *float64 `json:"weight,omitempty"`
	RPE          *int     `json:"rpe,omitempty"`
	IsWarmup     bool     `json:"is_warmup"`
	Notes        *string  `json:"notes,omitempty"`
}

// PersonalRecord represents a personal record
type PersonalRecord struct {
	ID           string    `json:"id"`
	UserID       string    `json:"user_id"`
	ExerciseID   string    `json:"exercise_id"`
	ExerciseName string    `json:"exercise_name"`
	RecordType   string    `json:"record_type"` // "max-weight", "max-reps", "max-volume"
	Value        float64   `json:"value"`
	WorkoutID    *string   `json:"workout_id,omitempty"`
	AchievedAt   time.Time `json:"achieved_at"`
	CreatedAt    time.Time `json:"created_at"`
}

// CreatePlanRequest represents the request to create a plan
type CreatePlanRequest struct {
	Name        string          `json:"name"`
	Description string          `json:"description,omitempty"`
	IsActive    bool            `json:"is_active"`
	Exercises   []PlanExercise  `json:"exercises"`
}

// UpdatePlanRequest represents the request to update a plan
type UpdatePlanRequest struct {
	Name        *string         `json:"name,omitempty"`
	Description *string         `json:"description,omitempty"`
	IsActive    *bool           `json:"is_active,omitempty"`
	Exercises   *[]PlanExercise `json:"exercises,omitempty"`
}

// CreateWorkoutRequest represents the request to create a workout
type CreateWorkoutRequest struct {
	PlanID          *string      `json:"plan_id,omitempty"`
	PlanName        *string      `json:"plan_name,omitempty"`
	StartedAt       time.Time    `json:"started_at"`
	CompletedAt     *time.Time   `json:"completed_at,omitempty"`
	DurationSeconds *int         `json:"duration_seconds,omitempty"`
	Notes           *string      `json:"notes,omitempty"`
	Sets            []WorkoutSet `json:"sets"`
}

// UpdateWorkoutRequest represents the request to update a workout
type UpdateWorkoutRequest struct {
	PlanID          *string       `json:"plan_id,omitempty"`
	PlanName        *string       `json:"plan_name,omitempty"`
	CompletedAt     *time.Time    `json:"completed_at,omitempty"`
	DurationSeconds *int          `json:"duration_seconds,omitempty"`
	Notes           *string       `json:"notes,omitempty"`
	Sets            *[]WorkoutSet `json:"sets,omitempty"`
}

// RegisterRequest represents user registration
type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	FullName string `json:"full_name,omitempty"`
}

// LoginRequest represents user login
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// AuthResponse represents authentication response with tokens
type AuthResponse struct {
	User         User   `json:"user"`
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresIn    int    `json:"expires_in"` // seconds
}
