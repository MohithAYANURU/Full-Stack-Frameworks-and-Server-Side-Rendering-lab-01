import { slugify, type ExerciseInput } from "@/lib/exercises";
import { MUSCLE_GROUPS } from "@/lib/muscle-groups";
import type { WorkoutInput } from "@/lib/workouts";

export type FieldErrors = Record<string, string>;

export type Validation<T> = { ok: true; data: T } | { ok: false; fields: FieldErrors };

function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function parseId(value: string): number | null {
  return /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

// A real calendar day, from 2000-01-01 to tomorrow (time zones)
function isValidDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  const tomorrow = Date.now() + 24 * 60 * 60 * 1000;
  return date.getTime() >= Date.UTC(2000, 0, 1) && date.getTime() <= tomorrow;
}

export function validateWorkoutInput(body: unknown): Validation<WorkoutInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const date = text(input.date);
  if (!isValidDay(date)) fields.date = "A date as YYYY-MM-DD, not in the future";

  const notes = input.notes === undefined ? "" : text(input.notes);
  if (input.notes !== undefined && typeof input.notes !== "string") {
    fields.notes = "Text, or leave it out";
  } else if (notes.length > 500) {
    fields.notes = "At most 500 characters";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { date, notes } };
}

// The exercise is sent by slug; the route turns it into an id, or a 422 if it does not exist
export type SetFields = { exerciseSlug: string; reps: number; weightKg: number };

export function validateSetInput(body: unknown): Validation<SetFields> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const exerciseSlug = text(input.exerciseSlug);
  if (!exerciseSlug) fields.exerciseSlug = "Choose an exercise";

  const reps = input.reps;
  if (typeof reps !== "number" || !Number.isInteger(reps) || reps < 1 || reps > 1000) {
    fields.reps = "A whole number from 1 to 1000";
  }

  const weightKg = input.weightKg;
  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg < 0 ||
    weightKg > 1000 ||
    Math.abs(Math.round(weightKg * 100) - weightKg * 100) > 1e-6
  ) {
    fields.weightKg = "A weight in kg from 0 to 1000, at most 2 decimals (0 for bodyweight)";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { exerciseSlug, reps: reps as number, weightKg: weightKg as number } };
}

export function validateExerciseInput(body: unknown): Validation<ExerciseInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const name = text(input.name);
  if (name.length < 2 || name.length > 60 || !slugify(name)) {
    fields.name = "Between 2 and 60 characters, with letters or digits";
  }

  const muscleGroup = text(input.muscleGroup);
  if (!MUSCLE_GROUPS.includes(muscleGroup)) {
    fields.muscleGroup = `One of: ${MUSCLE_GROUPS.join(", ")}`;
  }

  const description = text(input.description);
  if (description.length < 10 || description.length > 500) {
    fields.description = "Between 10 and 500 characters";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { name, muscleGroup, description } };
}
