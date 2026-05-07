"use client";

import { useState } from "react";

interface ParsedExercise {
  exerciseName: string;
  targetSets: number;
  targetReps: string;
  targetWeight: number | null;
  notes: string | null;
}

interface PlanImportProps {
  onImport: (planData: {
    name: string;
    description: string;
    exercises: ParsedExercise[];
  }) => void;
  onCancel: () => void;
}

export default function PlanImport({ onImport, onCancel }: PlanImportProps) {
  const [importMethod, setImportMethod] = useState<"csv" | "text" | null>(null);
  const [inputText, setInputText] = useState("");
  const [planName, setPlanName] = useState("");
  const [planDescription, setPlanDescription] = useState("");
  const [parsedExercises, setParsedExercises] = useState<ParsedExercise[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"method" | "input" | "preview">("method");

  // Parse CSV format: "Exercise Name, Sets, Reps, Weight, Notes"
  const parseCSV = (text: string): ParsedExercise[] => {
    const lines = text.trim().split("\n");
    const exercises: ParsedExercise[] = [];

    // Skip header row if it exists
    const startIndex = lines[0]?.toLowerCase().includes("exercise") ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const parts = line.split(",").map((p) => p.trim());
      if (parts.length < 3) continue;

      exercises.push({
        exerciseName: parts[0],
        targetSets: parseInt(parts[1]) || 3,
        targetReps: parts[2],
        targetWeight: parts[3] ? parseFloat(parts[3]) : null,
        notes: parts[4] || null,
      });
    }

    return exercises;
  };

  // Parse text format: "Exercise Name: 3 sets x 8-10 reps @ 185 lbs"
  const parseText = (text: string): ParsedExercise[] => {
    const lines = text.trim().split("\n");
    const exercises: ParsedExercise[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      // Pattern: "Exercise Name: 3 sets x 8-10 reps @ 185 lbs"
      // Also support: "Exercise Name: 3x8-10 @ 185"
      // Also support: "Exercise Name - 3 sets of 8-10 reps"

      let match = trimmed.match(/^(.+?):\s*(\d+)\s*(?:sets?)?\s*x\s*(.+?)(?:\s*@\s*(\d+(?:\.\d+)?)\s*(?:lbs?|kg)?)?$/i);

      if (!match) {
        match = trimmed.match(/^(.+?):\s*(\d+)x(.+?)(?:\s*@\s*(\d+(?:\.\d+)?)\s*(?:lbs?|kg)?)?$/i);
      }

      if (!match) {
        match = trimmed.match(/^(.+?)\s*-\s*(\d+)\s*(?:sets?)?\s*(?:of|x)\s*(.+?)(?:\s*@\s*(\d+(?:\.\d+)?)\s*(?:lbs?|kg)?)?$/i);
      }

      if (match) {
        const [, name, sets, reps, weight] = match;
        exercises.push({
          exerciseName: name.trim(),
          targetSets: parseInt(sets),
          targetReps: reps.trim().replace(/\s*reps?/i, ""),
          targetWeight: weight ? parseFloat(weight) : null,
          notes: null,
        });
      }
    }

    return exercises;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInputText(text);
      handleParse(text, "csv");
    };
    reader.readAsText(file);
  };

  const handleParse = (text: string, method: "csv" | "text") => {
    setError(null);

    try {
      const exercises = method === "csv" ? parseCSV(text) : parseText(text);

      if (exercises.length === 0) {
        setError(
          "No exercises found. Please check the format and try again."
        );
        return;
      }

      setParsedExercises(exercises);
      setStep("preview");
    } catch (err) {
      setError("Failed to parse input. Please check the format.");
      console.error(err);
    }
  };

  const handleConfirmImport = () => {
    if (!planName.trim()) {
      setError("Please enter a plan name");
      return;
    }

    if (parsedExercises.length === 0) {
      setError("No exercises to import");
      return;
    }

    onImport({
      name: planName,
      description: planDescription,
      exercises: parsedExercises,
    });
  };

  const renderMethodSelection = () => (
    <div>
      <h2 className="mb-2">Import Workout Plan</h2>
      <p style={{ color: "var(--text-secondary)" }} className="mb-6">
        Choose how you'd like to import your workout plan
      </p>

      <div className="space-y-3">
        {/* CSV Upload */}
        <button
          onClick={() => {
            setImportMethod("csv");
            setStep("input");
          }}
          className="w-full p-4 rounded-lg text-left transition-colors"
          style={{
            backgroundColor: "var(--bg-elevated-2)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="flex items-center gap-3">
            <svg
              className="w-6 h-6"
              style={{ color: "var(--purple-primary)" }}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
            <div>
              <div className="font-medium">Upload CSV File</div>
              <div
                className="text-sm"
                style={{ color: "var(--text-tertiary)" }}
              >
                Import from a spreadsheet or CSV file
              </div>
            </div>
          </div>
        </button>

        {/* Text Paste */}
        <button
          onClick={() => {
            setImportMethod("text");
            setStep("input");
          }}
          className="w-full p-4 rounded-lg text-left transition-colors"
          style={{
            backgroundColor: "var(--bg-elevated-2)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="flex items-center gap-3">
            <svg
              className="w-6 h-6"
              style={{ color: "var(--purple-primary)" }}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
              />
            </svg>
            <div>
              <div className="font-medium">Paste Text</div>
              <div
                className="text-sm"
                style={{ color: "var(--text-tertiary)" }}
              >
                Copy and paste from messages or notes
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  const renderInputForm = () => (
    <div>
      <button
        onClick={() => setStep("method")}
        className="mb-4 flex items-center gap-2 text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
        Back
      </button>

      <h2 className="mb-2">
        {importMethod === "csv" ? "Upload CSV File" : "Paste Workout Plan"}
      </h2>
      <p style={{ color: "var(--text-secondary)" }} className="mb-6">
        {importMethod === "csv"
          ? "Upload a CSV file with exercise details"
          : "Paste your workout plan in any format"}
      </p>

      {importMethod === "csv" ? (
        <div>
          <label
            htmlFor="csv-upload"
            className="flex flex-col items-center justify-center w-full h-48 rounded-lg cursor-pointer transition-colors mb-4"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
              border: "2px dashed var(--border)",
            }}
          >
            <div className="flex flex-col items-center">
              <svg
                className="w-12 h-12 mb-3"
                style={{ color: "var(--text-tertiary)" }}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              <p className="mb-1 font-medium">Click to upload CSV</p>
              <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
                or drag and drop
              </p>
            </div>
            <input
              id="csv-upload"
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div
            className="rounded-lg p-4 text-sm"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="font-medium mb-2">CSV Format Example:</p>
            <pre
              className="text-xs"
              style={{
                color: "var(--text-secondary)",
                fontFamily: "monospace",
              }}
            >
              {`Exercise Name, Sets, Reps, Weight, Notes
Bench Press, 4, 8-10, 185,
Overhead Press, 3, 10-12, 95,
Incline DB Press, 3, 10-12, 60,`}
            </pre>
          </div>
        </div>
      ) : (
        <div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Paste your workout plan here...

Examples:
Bench Press: 4 sets x 8-10 reps @ 185 lbs
Overhead Press: 3x10-12 @ 95
Incline DB Press - 3 sets of 10-12 @ 60`}
            className="w-full h-64 px-4 py-3 rounded-lg resize-none mb-4"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
              fontFamily: "system-ui",
            }}
          />

          <button
            onClick={() => handleParse(inputText, "text")}
            disabled={!inputText.trim()}
            className="w-full px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
            style={{
              backgroundColor: "var(--purple-primary)",
              color: "var(--text-primary)",
            }}
          >
            Parse & Preview
          </button>
        </div>
      )}

      {error && (
        <div
          className="mt-4 p-3 rounded-lg text-sm"
          style={{
            backgroundColor: "rgba(255, 69, 58, 0.1)",
            border: "1px solid var(--error)",
            color: "var(--error)",
          }}
        >
          {error}
        </div>
      )}
    </div>
  );

  const renderPreview = () => (
    <div>
      <button
        onClick={() => setStep("input")}
        className="mb-4 flex items-center gap-2 text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
        Back
      </button>

      <h2 className="mb-2">Review & Import</h2>
      <p style={{ color: "var(--text-secondary)" }} className="mb-6">
        Review your plan and add details
      </p>

      {/* Plan Details */}
      <div className="mb-6 space-y-4">
        <div>
          <label
            className="block mb-2 text-sm font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Plan Name *
          </label>
          <input
            type="text"
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            placeholder="e.g., Push Day A"
            className="w-full px-4 py-3 rounded-lg"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div>
          <label
            className="block mb-2 text-sm font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Description (Optional)
          </label>
          <textarea
            value={planDescription}
            onChange={(e) => setPlanDescription(e.target.value)}
            placeholder="Add any notes about this plan..."
            className="w-full px-4 py-3 rounded-lg resize-none"
            rows={2}
            style={{
              backgroundColor: "var(--bg-elevated-2)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      {/* Exercise Preview */}
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-3" style={{ color: "var(--text-secondary)" }}>
          Exercises ({parsedExercises.length})
        </h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {parsedExercises.map((exercise, index) => (
            <div
              key={index}
              className="p-3 rounded-lg"
              style={{
                backgroundColor: "var(--bg-elevated-2)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="font-medium mb-1">{exercise.exerciseName}</div>
              <div
                className="text-sm flex items-center gap-3"
                style={{ color: "var(--text-secondary)" }}
              >
                <span>
                  {exercise.targetSets} sets × {exercise.targetReps} reps
                </span>
                {exercise.targetWeight && (
                  <span>@ {exercise.targetWeight} lbs</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 px-6 py-3 rounded-lg font-medium transition-colors"
          style={{
            backgroundColor: "transparent",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        >
          Cancel
        </button>
        <button
          onClick={handleConfirmImport}
          disabled={!planName.trim()}
          className="flex-1 px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
          style={{
            backgroundColor: "var(--purple-primary)",
            color: "var(--text-primary)",
          }}
        >
          Import Plan
        </button>
      </div>

      {error && (
        <div
          className="mt-4 p-3 rounded-lg text-sm"
          style={{
            backgroundColor: "rgba(255, 69, 58, 0.1)",
            border: "1px solid var(--error)",
            color: "var(--error)",
          }}
        >
          {error}
        </div>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.8)" }}
      onClick={onCancel}
    >
      <div
        className="w-full md:max-w-2xl md:mx-4 rounded-t-2xl md:rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: "var(--bg-elevated-1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {step === "method" && renderMethodSelection()}
        {step === "input" && renderInputForm()}
        {step === "preview" && renderPreview()}
      </div>
    </div>
  );
}
