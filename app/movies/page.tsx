import type { Metadata } from "next";
import { MovieList } from "@/components/movie-list";
import { getMovies } from "@/lib/movies";

export const metadata: Metadata = {
  title: "Movies",
  description: "The movies you can vote for",
};

export const revalidate = 10;

export default async function MoviesPage() {
  const movies = await getMovies();

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 p-8">
      <h1 className="text-3xl font-bold">Movies</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Rendered at {new Date().toISOString()}
      </p>
      <MovieList movies={movies} />
    </main>
  );
}
