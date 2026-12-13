import type { NextRequest } from "next/server";
import { getCurrentUserId } from "@/lib/current-user";
import { getExerciseId } from "@/lib/exercises";
import { jsonError, readJson, serverError } from "@/lib/http";
import { parseId, validateSetInput } from "@/lib/validate";
import { deleteSet, updateSet } from "@/lib/workouts";

type Context = RouteContext<"/api/workouts/[id]/sets/[setId]">;

async function readIds(ctx: Context) {
  const { id, setId } = await ctx.params;
  return { workoutId: parseId(id), setId: parseId(setId) };
}

const BAD_IDS = "The ids must be positive whole numbers";

export async function PUT(request: NextRequest, ctx: Context) {
  const { workoutId, setId } = await readIds(ctx);
  if (workoutId === null || setId === null) return jsonError(400, BAD_IDS);

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateSetInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid set", result.fields);

  try {
    const { exerciseSlug, reps, weightKg } = result.data;
    const exerciseId = await getExerciseId(exerciseSlug);
    if (exerciseId === undefined) {
      return jsonError(422, "Invalid set", { exerciseSlug: "No exercise has this slug" });
    }
    const set = await updateSet(await getCurrentUserId(), workoutId, setId, {
      exerciseId,
      reps,
      weightKg,
    });
    if (!set) return jsonError(404, "Set not found");
    return Response.json(set);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_request: NextRequest, ctx: Context) {
  const { workoutId, setId } = await readIds(ctx);
  if (workoutId === null || setId === null) return jsonError(400, BAD_IDS);

  try {
    if (!(await deleteSet(await getCurrentUserId(), workoutId, setId))) {
      return jsonError(404, "Set not found");
    }
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
