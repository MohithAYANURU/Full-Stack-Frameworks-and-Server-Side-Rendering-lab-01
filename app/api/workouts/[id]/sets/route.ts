import type { NextRequest } from "next/server";
import { getCurrentUserId } from "@/lib/current-user";
import { getExerciseId } from "@/lib/exercises";
import { jsonError, readJson, serverError } from "@/lib/http";
import { parseId, validateSetInput } from "@/lib/validate";
import { addSet } from "@/lib/workouts";

type Context = RouteContext<"/api/workouts/[id]/sets">;

export async function POST(request: NextRequest, ctx: Context) {
  const workoutId = parseId((await ctx.params).id);
  if (workoutId === null) return jsonError(400, "The id must be a positive whole number");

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
    const set = await addSet(await getCurrentUserId(), workoutId, { exerciseId, reps, weightKg });
    if (!set) return jsonError(404, "Workout not found");
    return Response.json(set, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
