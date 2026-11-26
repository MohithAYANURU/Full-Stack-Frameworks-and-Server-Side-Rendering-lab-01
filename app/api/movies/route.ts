import type { NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/http";
import { getMovies } from "@/lib/movies";

export async function GET(request: NextRequest) {
  const genre = request.nextUrl.searchParams.get("genre");
  if (genre !== null && genre.trim() === "") {
    return jsonError(400, "genre cannot be empty");
  }

  try {
    const movies = await getMovies();
    const result = genre
      ? movies.filter((movie) => movie.genre.toLowerCase() === genre.toLowerCase())
      : movies;
    return Response.json(result);
  } catch (err) {
    return serverError(err);
  }
}
