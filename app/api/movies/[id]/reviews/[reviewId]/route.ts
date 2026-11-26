import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { jsonError, readJson, serverError } from "@/lib/http";
import { deleteReview, parseId, updateReview } from "@/lib/movies";
import { validateReviewInput } from "@/lib/validate";

type Context = RouteContext<"/api/movies/[id]/reviews/[reviewId]">;

async function readIds(ctx: Context) {
  const { id, reviewId } = await ctx.params;
  return { movieId: parseId(id), reviewId: parseId(reviewId) };
}

export async function PUT(request: NextRequest, ctx: Context) {
  const { movieId, reviewId } = await readIds(ctx);
  if (movieId === null || reviewId === null) {
    return jsonError(400, "The ids must be positive whole numbers");
  }

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateReviewInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid review", result.fields);

  try {
    const review = await updateReview(movieId, reviewId, result.data);
    if (!review) return jsonError(404, "Review not found");
    revalidatePath(`/movies/${movieId}`);
    return Response.json(review);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_request: NextRequest, ctx: Context) {
  const { movieId, reviewId } = await readIds(ctx);
  if (movieId === null || reviewId === null) {
    return jsonError(400, "The ids must be positive whole numbers");
  }

  try {
    if (!(await deleteReview(movieId, reviewId))) {
      return jsonError(404, "Review not found");
    }
    revalidatePath(`/movies/${movieId}`);
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
