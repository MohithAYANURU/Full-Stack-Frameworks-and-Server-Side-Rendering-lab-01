import type { NextRequest } from "next/server";
import { getCurrentUserId } from "@/lib/current-user";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateWorkoutInput } from "@/lib/validate";
import { createWorkout, getWorkouts } from "@/lib/workouts";

export async function GET() {
  try {
    return Response.json(await getWorkouts(await getCurrentUserId()));
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateWorkoutInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid workout", result.fields);

  try {
    const workout = await createWorkout(await getCurrentUserId(), result.data);
    return Response.json(workout, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
