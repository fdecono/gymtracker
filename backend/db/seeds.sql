-- GymTracker Seed Data
-- Standard exercise library (common exercises for all users)

-- Chest exercises
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-bench-press', 'Bench Press', 'Barbell bench press on flat bench', 'Chest', 'Barbell', false, NULL, NOW()),
('ex-incline-bench', 'Incline Bench Press', 'Barbell press on incline bench (30-45 degrees)', 'Chest', 'Barbell', false, NULL, NOW()),
('ex-decline-bench', 'Decline Bench Press', 'Barbell press on decline bench', 'Chest', 'Barbell', false, NULL, NOW()),
('ex-db-press', 'Dumbbell Bench Press', 'Dumbbell press on flat bench', 'Chest', 'Dumbbell', false, NULL, NOW()),
('ex-incline-db', 'Incline Dumbbell Press', 'Dumbbell press on incline bench', 'Chest', 'Dumbbell', false, NULL, NOW()),
('ex-chest-fly', 'Dumbbell Fly', 'Fly movement with dumbbells', 'Chest', 'Dumbbell', false, NULL, NOW()),
('ex-cable-fly', 'Cable Fly', 'Fly movement using cable machine', 'Chest', 'Cable', false, NULL, NOW()),
('ex-pushup', 'Push-up', 'Bodyweight push-up', 'Chest', 'Bodyweight', false, NULL, NOW());

-- Back exercises
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-deadlift', 'Deadlift', 'Conventional barbell deadlift', 'Back', 'Barbell', false, NULL, NOW()),
('ex-barbell-row', 'Barbell Row', 'Bent-over barbell row', 'Back', 'Barbell', false, NULL, NOW()),
('ex-db-row', 'Dumbbell Row', 'Single-arm dumbbell row', 'Back', 'Dumbbell', false, NULL, NOW()),
('ex-lat-pulldown', 'Lat Pulldown', 'Wide-grip lat pulldown', 'Back', 'Cable', false, NULL, NOW()),
('ex-pullup', 'Pull-up', 'Bodyweight pull-up', 'Back', 'Bodyweight', false, NULL, NOW()),
('ex-chinup', 'Chin-up', 'Underhand grip pull-up', 'Back', 'Bodyweight', false, NULL, NOW()),
('ex-cable-row', 'Seated Cable Row', 'Seated cable row', 'Back', 'Cable', false, NULL, NOW()),
('ex-tbar-row', 'T-Bar Row', 'T-bar row', 'Back', 'Barbell', false, NULL, NOW());

-- Shoulder exercises
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-ohp', 'Overhead Press', 'Standing barbell overhead press', 'Shoulders', 'Barbell', false, NULL, NOW()),
('ex-db-shoulder', 'Dumbbell Shoulder Press', 'Seated or standing dumbbell press', 'Shoulders', 'Dumbbell', false, NULL, NOW()),
('ex-lateral-raise', 'Lateral Raise', 'Dumbbell lateral raise', 'Shoulders', 'Dumbbell', false, NULL, NOW()),
('ex-front-raise', 'Front Raise', 'Dumbbell or plate front raise', 'Shoulders', 'Dumbbell', false, NULL, NOW()),
('ex-rear-delt-fly', 'Rear Delt Fly', 'Dumbbell rear delt fly', 'Shoulders', 'Dumbbell', false, NULL, NOW()),
('ex-arnold-press', 'Arnold Press', 'Arnold press with dumbbells', 'Shoulders', 'Dumbbell', false, NULL, NOW()),
('ex-upright-row', 'Upright Row', 'Barbell upright row', 'Shoulders', 'Barbell', false, NULL, NOW());

-- Leg exercises
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-squat', 'Squat', 'Barbell back squat', 'Legs', 'Barbell', false, NULL, NOW()),
('ex-front-squat', 'Front Squat', 'Barbell front squat', 'Legs', 'Barbell', false, NULL, NOW()),
('ex-leg-press', 'Leg Press', 'Machine leg press', 'Legs', 'Machine', false, NULL, NOW()),
('ex-leg-curl', 'Leg Curl', 'Lying or seated leg curl', 'Legs', 'Machine', false, NULL, NOW()),
('ex-leg-extension', 'Leg Extension', 'Machine leg extension', 'Legs', 'Machine', false, NULL, NOW()),
('ex-lunge', 'Lunge', 'Walking or stationary lunge', 'Legs', 'Dumbbell', false, NULL, NOW()),
('ex-bulgarian-split', 'Bulgarian Split Squat', 'Rear-foot-elevated split squat', 'Legs', 'Dumbbell', false, NULL, NOW()),
('ex-calf-raise', 'Calf Raise', 'Standing or seated calf raise', 'Legs', 'Machine', false, NULL, NOW()),
('ex-rdl', 'Romanian Deadlift', 'Romanian deadlift (RDL)', 'Legs', 'Barbell', false, NULL, NOW());

-- Arm exercises (Biceps)
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-barbell-curl', 'Barbell Curl', 'Standing barbell curl', 'Arms', 'Barbell', false, NULL, NOW()),
('ex-db-curl', 'Dumbbell Curl', 'Alternating or simultaneous dumbbell curl', 'Arms', 'Dumbbell', false, NULL, NOW()),
('ex-hammer-curl', 'Hammer Curl', 'Neutral grip dumbbell curl', 'Arms', 'Dumbbell', false, NULL, NOW()),
('ex-preacher-curl', 'Preacher Curl', 'Preacher bench curl', 'Arms', 'Barbell', false, NULL, NOW()),
('ex-cable-curl', 'Cable Curl', 'Cable bicep curl', 'Arms', 'Cable', false, NULL, NOW()),
('ex-concentration-curl', 'Concentration Curl', 'Seated concentration curl', 'Arms', 'Dumbbell', false, NULL, NOW());

-- Arm exercises (Triceps)
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-tricep-pushdown', 'Tricep Pushdown', 'Cable tricep pushdown', 'Arms', 'Cable', false, NULL, NOW()),
('ex-overhead-extension', 'Overhead Tricep Extension', 'Dumbbell or cable overhead extension', 'Arms', 'Dumbbell', false, NULL, NOW()),
('ex-close-grip-bench', 'Close-Grip Bench Press', 'Narrow grip barbell bench press', 'Arms', 'Barbell', false, NULL, NOW()),
('ex-dips', 'Dips', 'Parallel bar dips', 'Arms', 'Bodyweight', false, NULL, NOW()),
('ex-skull-crusher', 'Skull Crusher', 'Lying tricep extension', 'Arms', 'Barbell', false, NULL, NOW()),
('ex-db-kickback', 'Dumbbell Kickback', 'Single-arm tricep kickback', 'Arms', 'Dumbbell', false, NULL, NOW());

-- Core exercises
INSERT INTO exercises (id, name, description, muscle_group, equipment, is_custom, user_id, created_at) VALUES
('ex-plank', 'Plank', 'Front plank hold', 'Core', 'Bodyweight', false, NULL, NOW()),
('ex-crunch', 'Crunch', 'Abdominal crunch', 'Core', 'Bodyweight', false, NULL, NOW()),
('ex-russian-twist', 'Russian Twist', 'Seated russian twist', 'Core', 'Bodyweight', false, NULL, NOW()),
('ex-leg-raise', 'Leg Raise', 'Hanging or lying leg raise', 'Core', 'Bodyweight', false, NULL, NOW()),
('ex-cable-crunch', 'Cable Crunch', 'Kneeling cable crunch', 'Core', 'Cable', false, NULL, NOW()),
('ex-ab-wheel', 'Ab Wheel Rollout', 'Ab wheel rollout', 'Core', 'Ab Wheel', false, NULL, NOW()),
('ex-side-plank', 'Side Plank', 'Side plank hold', 'Core', 'Bodyweight', false, NULL, NOW());

-- Demo user (for testing)
INSERT INTO users (id, email, password_hash, full_name, created_at, updated_at, is_active) VALUES
('demo-user', 'demo@gymtracker.app', '$2a$10$demo.hash.placeholder', 'Demo User', NOW(), NOW(), true);

-- Demo plan (for testing)
INSERT INTO plans (id, user_id, name, description, is_active, created_at, updated_at) VALUES
('plan-demo-push', 'demo-user', 'Push Day A', 'Chest, shoulders, and triceps', true, NOW(), NOW());

INSERT INTO plan_exercises (id, plan_id, exercise_id, exercise_name, order_index, target_sets, target_reps, target_weight, notes) VALUES
('pe-1', 'plan-demo-push', 'ex-bench-press', 'Bench Press', 1, 4, '8-10', 185.0, NULL),
('pe-2', 'plan-demo-push', 'ex-ohp', 'Overhead Press', 2, 3, '10-12', 95.0, NULL),
('pe-3', 'plan-demo-push', 'ex-incline-db', 'Incline Dumbbell Press', 3, 3, '10-12', 60.0, NULL),
('pe-4', 'plan-demo-push', 'ex-tricep-pushdown', 'Tricep Pushdown', 4, 3, '12-15', 40.0, NULL);
