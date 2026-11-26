import Link from "next/link";
import { getMovies, getVotes } from "@/lib/movies";

export async function TopMovies() {
  const [movies, { votes, countedAt }] = await Promise.all([getMovies(), getVotes()]);
  const voteCounts = new Map(votes.map((vote) => [vote.movieId, vote.count]));
  const topMovies = [...movies]
    .sort((a, b) => (voteCounts.get(b.id) ?? 0) - (voteCounts.get(a.id) ?? 0))
    .slice(0, 3);

  return (
    <section aria-labelledby="top-movies" className="mt-8">
      <h2 id="top-movies" className="text-xl font-semibold">
        Top movies tonight
      </h2>
      <ol className="mt-4 space-y-3">
        {topMovies.map((movie) => (
          <li key={movie.id} className="rounded border p-4">
            <Link href={`/movies/${movie.id}`} className="font-semibold hover:underline">
              {movie.title}
            </Link>
            <p className="text-sm">{voteCounts.get(movie.id) ?? 0} votes</p>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
        Votes read at {countedAt}
      </p>
    </section>
  );
}
