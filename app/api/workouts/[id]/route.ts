import type { NextRequest } from "next/server";
import { getCurrentUserId } from "@/lib/current-user";
import { jsonError, readJson, serverError } from "@/lib/http";
import { parseId, validateWorkoutInput } from "@/lib/validate";
import { deleteWorkout, getWorkout, updateWorkout } from "@/lib/workouts";

type Context = RouteContext<"/api/workouts/[id]">;

const BAD_ID = "The id must be a positive whole number";

export async function GET(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, BAD_ID);

  try {
    const workout = await getWorkout(await getCurrentUserId(), id);
    if (!workout) return jsonError(404, "Workout not found");
    return Response.json(workout);
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, BAD_ID);

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateWorkoutInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid workout", result.fields);

  try {
    const workout = await updateWorkout(await getCurrentUserId(), id, result.data);
    if (!workout) return jsonError(404, "Workout not found");
    return Response.json(workout);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, BAD_ID);

  try {
    if (!(await deleteWorkout(await getCurrentUserId(), id))) {
      return jsonError(404, "Workout not found");
    }
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
