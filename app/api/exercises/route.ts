import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { createExercise, getExercises } from "@/lib/exercises";
import { jsonError, readJson, serverError } from "@/lib/http";
import { validateExerciseInput } from "@/lib/validate";

export async function GET() {
  try {
    return Response.json(await getExercises());
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateExerciseInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid exercise", result.fields);

  try {
    const exercise = await createExercise(result.data);
    if (!exercise) {
      return jsonError(409, "This exercise exists already", {
        name: "Another exercise has this name",
      });
    }
    revalidatePath("/exercises");
    return Response.json(exercise, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
