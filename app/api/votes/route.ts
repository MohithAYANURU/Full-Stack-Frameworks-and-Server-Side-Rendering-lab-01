import type { NextRequest } from "next/server";
import { jsonError, readJson, serverError } from "@/lib/http";
import { addVote, getVotes } from "@/lib/movies";
import { validateVoteInput } from "@/lib/validate";

export async function GET() {
  try {
    return Response.json(await getVotes());
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateVoteInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid vote", result.fields);

  try {
    const vote = await addVote(result.data.movieId);
    if (!vote) return jsonError(404, "Movie not found");
    return Response.json(vote, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
