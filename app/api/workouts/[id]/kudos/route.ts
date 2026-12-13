import type { NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/http";
import { parseId } from "@/lib/validate";
import { addKudos } from "@/lib/workouts";

type Context = RouteContext<"/api/workouts/[id]/kudos">;

// No body: one call is one more kudos
export async function POST(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) return jsonError(400, "The id must be a positive whole number");

  try {
    const result = await addKudos(id);
    if (!result) return jsonError(404, "Workout not found");
    return Response.json(result);
  } catch (err) {
    return serverError(err);
  }
}
