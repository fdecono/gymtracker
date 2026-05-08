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

func (s *Server) handleListPlans(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	query := `
		SELECT id, user_id, name, description, is_active, created_at, updated_at
		FROM plans
		WHERE user_id = $1
		ORDER BY created_at DESC
	`

	rows, err := s.db.Pool.Query(r.Context(), query, userID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch plans")
		return
	}
	defer rows.Close()

	plans := []models.Plan{}
	for rows.Next() {
		var plan models.Plan
		err := rows.Scan(&plan.ID, &plan.UserID, &plan.Name, &plan.Description, &plan.IsActive, &plan.CreatedAt, &plan.UpdatedAt)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to scan plan")
			return
		}

		// Fetch exercises for this plan
		plan.Exercises, err = s.getPlanExercises(r.Context(), plan.ID)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to fetch plan exercises")
			return
		}

		plans = append(plans, plan)
	}

	respondJSON(w, http.StatusOK, plans)
}

func (s *Server) handleGetPlan(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	planID := chi.URLParam(r, "id")
	if planID == "" {
		respondError(w, http.StatusBadRequest, "Plan ID is required")
		return
	}

	query := `
		SELECT id, user_id, name, description, is_active, created_at, updated_at
		FROM plans
		WHERE id = $1 AND user_id = $2
	`

	var plan models.Plan
	err := s.db.Pool.QueryRow(r.Context(), query, planID, userID).
		Scan(&plan.ID, &plan.UserID, &plan.Name, &plan.Description, &plan.IsActive, &plan.CreatedAt, &plan.UpdatedAt)

	if err == pgx.ErrNoRows {
		respondError(w, http.StatusNotFound, "Plan not found")
		return
	}
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch plan")
		return
	}

	// Fetch exercises
	plan.Exercises, err = s.getPlanExercises(r.Context(), plan.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch plan exercises")
		return
	}

	respondJSON(w, http.StatusOK, plan)
}

func (s *Server) handleCreatePlan(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	var req models.CreatePlanRequest
	if err := decodeJSON(r, &req); err != nil {
		respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Validate
	if req.Name == "" {
		respondError(w, http.StatusBadRequest, "Plan name is required")
		return
	}

	// Use client-provided ID or generate one
	planID := fmt.Sprintf("plan-%d", time.Now().UnixNano())

	// Start transaction
	tx, err := s.db.Pool.Begin(r.Context())
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to start transaction")
		return
	}
	defer tx.Rollback(r.Context())

	// Insert plan
	planQuery := `
		INSERT INTO plans (id, user_id, name, description, is_active, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
		RETURNING id, user_id, name, description, is_active, created_at, updated_at
	`

	var plan models.Plan
	err = tx.QueryRow(r.Context(), planQuery, planID, userID, req.Name, req.Description, req.IsActive).
		Scan(&plan.ID, &plan.UserID, &plan.Name, &plan.Description, &plan.IsActive, &plan.CreatedAt, &plan.UpdatedAt)

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to create plan")
		return
	}

	// Insert exercises
	if len(req.Exercises) > 0 {
		exerciseQuery := `
			INSERT INTO plan_exercises (id, plan_id, exercise_id, exercise_name, order_index, target_sets, target_reps, target_weight, notes)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		`

		for _, ex := range req.Exercises {
			exerciseID := fmt.Sprintf("pe-%d-%d", time.Now().UnixNano(), ex.OrderIndex)
			_, err := tx.Exec(r.Context(), exerciseQuery,
				exerciseID, plan.ID, ex.ExerciseID, ex.ExerciseName, ex.OrderIndex,
				ex.TargetSets, ex.TargetReps, ex.TargetWeight, ex.Notes)

			if err != nil {
				respondError(w, http.StatusInternalServerError, "Failed to create plan exercises")
				return
			}
		}

		// Fetch created exercises
		plan.Exercises, err = s.getPlanExercisesTx(r.Context(), tx, plan.ID)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to fetch plan exercises")
			return
		}
	}

	// Commit transaction
	if err := tx.Commit(r.Context()); err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to commit transaction")
		return
	}

	respondJSON(w, http.StatusCreated, plan)
}

func (s *Server) handleUpdatePlan(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	planID := chi.URLParam(r, "id")
	if planID == "" {
		respondError(w, http.StatusBadRequest, "Plan ID is required")
		return
	}

	var req models.UpdatePlanRequest
	if err := decodeJSON(r, &req); err != nil {
		respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Build update query dynamically
	query := `UPDATE plans SET updated_at = NOW()`
	args := []interface{}{planID, userID}
	argCount := 2

	if req.Name != nil {
		argCount++
		query += fmt.Sprintf(", name = $%d", argCount)
		args = append(args, *req.Name)
	}
	if req.Description != nil {
		argCount++
		query += fmt.Sprintf(", description = $%d", argCount)
		args = append(args, *req.Description)
	}
	if req.IsActive != nil {
		argCount++
		query += fmt.Sprintf(", is_active = $%d", argCount)
		args = append(args, *req.IsActive)
	}

	query += ` WHERE id = $1 AND user_id = $2 RETURNING id, user_id, name, description, is_active, created_at, updated_at`

	var plan models.Plan
	err := s.db.Pool.QueryRow(r.Context(), query, args...).
		Scan(&plan.ID, &plan.UserID, &plan.Name, &plan.Description, &plan.IsActive, &plan.CreatedAt, &plan.UpdatedAt)

	if err == pgx.ErrNoRows {
		respondError(w, http.StatusNotFound, "Plan not found")
		return
	}
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to update plan")
		return
	}

	// Fetch exercises
	plan.Exercises, err = s.getPlanExercises(r.Context(), plan.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch plan exercises")
		return
	}

	respondJSON(w, http.StatusOK, plan)
}

func (s *Server) handleDeletePlan(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	planID := chi.URLParam(r, "id")
	if planID == "" {
		respondError(w, http.StatusBadRequest, "Plan ID is required")
		return
	}

	query := `DELETE FROM plans WHERE id = $1 AND user_id = $2`
	result, err := s.db.Pool.Exec(r.Context(), query, planID, userID)

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to delete plan")
		return
	}

	if result.RowsAffected() == 0 {
		respondError(w, http.StatusNotFound, "Plan not found")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// Helper function to get plan exercises
func (s *Server) getPlanExercises(ctx context.Context, planID string) ([]models.PlanExercise, error) {
	query := `
		SELECT id, plan_id, exercise_id, exercise_name, order_index, target_sets, target_reps, target_weight, notes
		FROM plan_exercises
		WHERE plan_id = $1
		ORDER BY order_index ASC
	`

	rows, err := s.db.Pool.Query(ctx, query, planID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	exercises := []models.PlanExercise{}
	for rows.Next() {
		var ex models.PlanExercise
		err := rows.Scan(&ex.ID, &ex.PlanID, &ex.ExerciseID, &ex.ExerciseName, &ex.OrderIndex, &ex.TargetSets, &ex.TargetReps, &ex.TargetWeight, &ex.Notes)
		if err != nil {
			return nil, err
		}
		exercises = append(exercises, ex)
	}

	return exercises, nil
}

// Helper function to get plan exercises within a transaction
func (s *Server) getPlanExercisesTx(ctx context.Context, tx pgx.Tx, planID string) ([]models.PlanExercise, error) {
	query := `
		SELECT id, plan_id, exercise_id, exercise_name, order_index, target_sets, target_reps, target_weight, notes
		FROM plan_exercises
		WHERE plan_id = $1
		ORDER BY order_index ASC
	`

	rows, err := tx.Query(ctx, query, planID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	exercises := []models.PlanExercise{}
	for rows.Next() {
		var ex models.PlanExercise
		err := rows.Scan(&ex.ID, &ex.PlanID, &ex.ExerciseID, &ex.ExerciseName, &ex.OrderIndex, &ex.TargetSets, &ex.TargetReps, &ex.TargetWeight, &ex.Notes)
		if err != nil {
			return nil, err
		}
		exercises = append(exercises, ex)
	}

	return exercises, nil
}
