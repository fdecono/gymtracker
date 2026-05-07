package api

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/fefi/gymtracker/internal/middleware"
	"github.com/fefi/gymtracker/internal/models"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
)

func (s *Server) handleListWorkouts(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	// Parse query parameters for date filtering
	startDate := r.URL.Query().Get("start_date")
	endDate := r.URL.Query().Get("end_date")

	query := `
		SELECT id, user_id, plan_id, plan_name, started_at, completed_at, duration_seconds, notes, synced, created_at
		FROM workouts
		WHERE user_id = $1
	`

	args := []interface{}{userID}
	if startDate != "" && endDate != "" {
		query += ` AND started_at BETWEEN $2 AND $3`
		args = append(args, startDate, endDate)
	}

	query += ` ORDER BY started_at DESC LIMIT 100`

	rows, err := s.db.Pool.Query(r.Context(), query, args...)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch workouts")
		return
	}
	defer rows.Close()

	workouts := []models.Workout{}
	for rows.Next() {
		var workout models.Workout
		err := rows.Scan(&workout.ID, &workout.UserID, &workout.PlanID, &workout.PlanName,
			&workout.StartedAt, &workout.CompletedAt, &workout.DurationSeconds, &workout.Notes,
			&workout.Synced, &workout.CreatedAt)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to scan workout")
			return
		}

		// Fetch sets for this workout
		workout.Sets, err = s.getWorkoutSets(r.Context(), workout.ID)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to fetch workout sets")
			return
		}

		workouts = append(workouts, workout)
	}

	respondJSON(w, http.StatusOK, workouts)
}

func (s *Server) handleGetWorkout(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	workoutID := chi.URLParam(r, "id")
	if workoutID == "" {
		respondError(w, http.StatusBadRequest, "Workout ID is required")
		return
	}

	query := `
		SELECT id, user_id, plan_id, plan_name, started_at, completed_at, duration_seconds, notes, synced, created_at
		FROM workouts
		WHERE id = $1 AND user_id = $2
	`

	var workout models.Workout
	err := s.db.Pool.QueryRow(r.Context(), query, workoutID, userID).
		Scan(&workout.ID, &workout.UserID, &workout.PlanID, &workout.PlanName,
			&workout.StartedAt, &workout.CompletedAt, &workout.DurationSeconds, &workout.Notes,
			&workout.Synced, &workout.CreatedAt)

	if err == pgx.ErrNoRows {
		respondError(w, http.StatusNotFound, "Workout not found")
		return
	}
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch workout")
		return
	}

	// Fetch sets
	workout.Sets, err = s.getWorkoutSets(r.Context(), workout.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch workout sets")
		return
	}

	respondJSON(w, http.StatusOK, workout)
}

func (s *Server) handleCreateWorkout(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	var req models.CreateWorkoutRequest
	if err := decodeJSON(r, &req); err != nil {
		respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Use client-provided ID or generate one
	workoutID := fmt.Sprintf("workout-%d", time.Now().UnixNano())

	// Start transaction
	tx, err := s.db.Pool.Begin(r.Context())
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to start transaction")
		return
	}
	defer tx.Rollback(r.Context())

	// Insert workout
	workoutQuery := `
		INSERT INTO workouts (id, user_id, plan_id, plan_name, started_at, completed_at, duration_seconds, notes, synced, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW())
		RETURNING id, user_id, plan_id, plan_name, started_at, completed_at, duration_seconds, notes, synced, created_at
	`

	var workout models.Workout
	err = tx.QueryRow(r.Context(), workoutQuery,
		workoutID, userID, req.PlanID, req.PlanName, req.StartedAt, req.CompletedAt, req.DurationSeconds, req.Notes).
		Scan(&workout.ID, &workout.UserID, &workout.PlanID, &workout.PlanName,
			&workout.StartedAt, &workout.CompletedAt, &workout.DurationSeconds, &workout.Notes,
			&workout.Synced, &workout.CreatedAt)

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to create workout")
		return
	}

	// Insert workout sets
	if len(req.Sets) > 0 {
		setQuery := `
			INSERT INTO workout_sets (id, workout_id, exercise_id, exercise_name, order_index, reps, weight, rpe, is_warmup, notes)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		`

		for _, set := range req.Sets {
			setID := fmt.Sprintf("set-%d-%d", time.Now().UnixNano(), set.OrderIndex)
			_, err := tx.Exec(r.Context(), setQuery,
				setID, workout.ID, set.ExerciseID, set.ExerciseName, set.OrderIndex,
				set.Reps, set.Weight, set.RPE, set.IsWarmup, set.Notes)

			if err != nil {
				respondError(w, http.StatusInternalServerError, "Failed to create workout sets")
				return
			}
		}

		// Fetch created sets
		workout.Sets, err = s.getWorkoutSetsTx(r.Context(), tx, workout.ID)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to fetch workout sets")
			return
		}
	}

	// Commit transaction
	if err := tx.Commit(r.Context()); err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to commit transaction")
		return
	}

	respondJSON(w, http.StatusCreated, workout)
}

func (s *Server) handleUpdateWorkout(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	workoutID := chi.URLParam(r, "id")
	if workoutID == "" {
		respondError(w, http.StatusBadRequest, "Workout ID is required")
		return
	}

	var req models.UpdateWorkoutRequest
	if err := decodeJSON(r, &req); err != nil {
		respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Build update query dynamically
	query := `UPDATE workouts SET synced = true`
	args := []interface{}{workoutID, userID}
	argCount := 2

	if req.PlanID != nil {
		argCount++
		query += fmt.Sprintf(", plan_id = $%d", argCount)
		args = append(args, *req.PlanID)
	}
	if req.PlanName != nil {
		argCount++
		query += fmt.Sprintf(", plan_name = $%d", argCount)
		args = append(args, *req.PlanName)
	}
	if req.CompletedAt != nil {
		argCount++
		query += fmt.Sprintf(", completed_at = $%d", argCount)
		args = append(args, *req.CompletedAt)
	}
	if req.DurationSeconds != nil {
		argCount++
		query += fmt.Sprintf(", duration_seconds = $%d", argCount)
		args = append(args, *req.DurationSeconds)
	}
	if req.Notes != nil {
		argCount++
		query += fmt.Sprintf(", notes = $%d", argCount)
		args = append(args, *req.Notes)
	}

	query += ` WHERE id = $1 AND user_id = $2 RETURNING id, user_id, plan_id, plan_name, started_at, completed_at, duration_seconds, notes, synced, created_at`

	var workout models.Workout
	err := s.db.Pool.QueryRow(r.Context(), query, args...).
		Scan(&workout.ID, &workout.UserID, &workout.PlanID, &workout.PlanName,
			&workout.StartedAt, &workout.CompletedAt, &workout.DurationSeconds, &workout.Notes,
			&workout.Synced, &workout.CreatedAt)

	if err == pgx.ErrNoRows {
		respondError(w, http.StatusNotFound, "Workout not found")
		return
	}
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to update workout")
		return
	}

	// Fetch sets
	workout.Sets, err = s.getWorkoutSets(r.Context(), workout.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch workout sets")
		return
	}

	respondJSON(w, http.StatusOK, workout)
}

func (s *Server) handleDeleteWorkout(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	workoutID := chi.URLParam(r, "id")
	if workoutID == "" {
		respondError(w, http.StatusBadRequest, "Workout ID is required")
		return
	}

	query := `DELETE FROM workouts WHERE id = $1 AND user_id = $2`
	result, err := s.db.Pool.Exec(r.Context(), query, workoutID, userID)

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to delete workout")
		return
	}

	if result.RowsAffected() == 0 {
		respondError(w, http.StatusNotFound, "Workout not found")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Helper functions
func (s *Server) getWorkoutSets(ctx context.Context, workoutID string) ([]models.WorkoutSet, error) {
	query := `
		SELECT id, workout_id, exercise_id, exercise_name, order_index, reps, weight, rpe, is_warmup, notes
		FROM workout_sets
		WHERE workout_id = $1
		ORDER BY order_index ASC
	`

	rows, err := s.db.Pool.Query(ctx, query, workoutID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	sets := []models.WorkoutSet{}
	for rows.Next() {
		var set models.WorkoutSet
		err := rows.Scan(&set.ID, &set.WorkoutID, &set.ExerciseID, &set.ExerciseName, &set.OrderIndex, &set.Reps, &set.Weight, &set.RPE, &set.IsWarmup, &set.Notes)
		if err != nil {
			return nil, err
		}
		sets = append(sets, set)
	}

	return sets, nil
}

func (s *Server) getWorkoutSetsTx(ctx context.Context, tx pgx.Tx, workoutID string) ([]models.WorkoutSet, error) {
	query := `
		SELECT id, workout_id, exercise_id, exercise_name, order_index, reps, weight, rpe, is_warmup, notes
		FROM workout_sets
		WHERE workout_id = $1
		ORDER BY order_index ASC
	`

	rows, err := tx.Query(ctx, query, workoutID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	sets := []models.WorkoutSet{}
	for rows.Next() {
		var set models.WorkoutSet
		err := rows.Scan(&set.ID, &set.WorkoutID, &set.ExerciseID, &set.ExerciseName, &set.OrderIndex, &set.Reps, &set.Weight, &set.RPE, &set.IsWarmup, &set.Notes)
		if err != nil {
			return nil, err
		}
		sets = append(sets, set)
	}

	return sets, nil
}
