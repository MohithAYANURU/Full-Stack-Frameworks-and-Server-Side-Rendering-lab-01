import { TopMovies } from "@/components/top-movies";

export const dynamic = "force-dynamic";

export default async function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 p-8">
      <h1 className="text-3xl font-bold">Movie Night</h1>
      <p className="mt-2">Browse the shortlist and vote for the movie to watch tonight.</p>
      <TopMovies />
    </main>
  );
}
