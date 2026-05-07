package api

import (
	"net/http"

	"github.com/fefi/gymtracker/internal/middleware"
	"github.com/fefi/gymtracker/internal/models"
	"github.com/go-chi/chi/v5"
)

func (s *Server) handleListExercises(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	// Get standard exercises + user's custom exercises
	query := `
		SELECT id, name, description, muscle_group, equipment, is_custom, user_id, created_at
		FROM exercises
		WHERE user_id IS NULL OR user_id = $1
		ORDER BY is_custom ASC, name ASC
	`

	rows, err := s.db.Pool.Query(r.Context(), query, userID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch exercises")
		return
	}
	defer rows.Close()

	exercises := []models.Exercise{}
	for rows.Next() {
		var ex models.Exercise
		err := rows.Scan(&ex.ID, &ex.Name, &ex.Description, &ex.MuscleGroup, &ex.Equipment, &ex.IsCustom, &ex.UserID, &ex.CreatedAt)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to scan exercise")
			return
		}
		exercises = append(exercises, ex)
	}

	respondJSON(w, http.StatusOK, exercises)
}

func (s *Server) handleCreateExercise(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	var ex models.Exercise
	if err := decodeJSON(r, &ex); err != nil {
		respondError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	// Validate
	if ex.Name == "" || ex.MuscleGroup == "" {
		respondError(w, http.StatusBadRequest, "Exercise name and muscle group are required")
		return
	}

	// Insert custom exercise
	query := `
		INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at)
		VALUES ($1, $2, $3, $4, $5, true, $6, NOW())
		RETURNING id, name, description, muscle_group, equipment, is_custom, user_id, created_at
	`

	err := s.db.Pool.QueryRow(r.Context(), query, ex.ID, ex.Name, ex.Description, ex.MuscleGroup, ex.Equipment, userID).
		Scan(&ex.ID, &ex.Name, &ex.Description, &ex.MuscleGroup, &ex.Equipment, &ex.IsCustom, &ex.UserID, &ex.CreatedAt)

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to create exercise")
		return
	}

	respondJSON(w, http.StatusCreated, ex)
}

func (s *Server) handleListPersonalRecords(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	query := `
		SELECT id, user_id, exercise_id, exercise_name, record_type, value, workout_id, achieved_at, created_at
		FROM personal_records
		WHERE user_id = $1
		ORDER BY achieved_at DESC
		LIMIT 100
	`

	rows, err := s.db.Pool.Query(r.Context(), query, userID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch personal records")
		return
	}
	defer rows.Close()

	records := []models.PersonalRecord{}
	for rows.Next() {
		var pr models.PersonalRecord
		err := rows.Scan(&pr.ID, &pr.UserID, &pr.ExerciseID, &pr.ExerciseName, &pr.RecordType, &pr.Value, &pr.WorkoutID, &pr.AchievedAt, &pr.CreatedAt)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to scan personal record")
			return
		}
		records = append(records, pr)
	}

	respondJSON(w, http.StatusOK, records)
}

func (s *Server) handleGetExerciseRecords(w http.ResponseWriter, r *http.Request) {
	userID, ok := middleware.GetUserID(r.Context())
	if !ok {
		respondError(w, http.StatusUnauthorized, "User not authenticated")
		return
	}

	exerciseID := chi.URLParam(r, "exerciseId")
	if exerciseID == "" {
		respondError(w, http.StatusBadRequest, "Exercise ID is required")
		return
	}

	query := `
		SELECT id, user_id, exercise_id, exercise_name, record_type, value, workout_id, achieved_at, created_at
		FROM personal_records
		WHERE user_id = $1 AND exercise_id = $2
		ORDER BY achieved_at DESC
	`

	rows, err := s.db.Pool.Query(r.Context(), query, userID, exerciseID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch exercise records")
		return
	}
	defer rows.Close()

	records := []models.PersonalRecord{}
	for rows.Next() {
		var pr models.PersonalRecord
		err := rows.Scan(&pr.ID, &pr.UserID, &pr.ExerciseID, &pr.ExerciseName, &pr.RecordType, &pr.Value, &pr.WorkoutID, &pr.AchievedAt, &pr.CreatedAt)
		if err != nil {
			respondError(w, http.StatusInternalServerError, "Failed to scan personal record")
			return
		}
		records = append(records, pr)
	}

	respondJSON(w, http.StatusOK, records)
}
