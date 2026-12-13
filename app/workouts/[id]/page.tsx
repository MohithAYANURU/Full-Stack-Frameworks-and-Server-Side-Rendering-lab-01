import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { DeleteWorkout } from "@/components/delete-workout";
import { KudosButton } from "@/components/kudos-button";
import { SetForm } from "@/components/set-form";
import { SetRow } from "@/components/set-row";
import { WorkoutForm } from "@/components/workout-form";
import { getCurrentUserId } from "@/lib/current-user";
import { getExercises } from "@/lib/exercises";
import { formatDay } from "@/lib/format";
import { parseId } from "@/lib/validate";
import { getWorkout } from "@/lib/workouts";

// A private, per-user page: rendered on every request (SSR), never prerendered
export const dynamic = "force-dynamic";

// cache(): generateMetadata and the page share one query per request
const loadWorkout = cache(async (rawId: string) => {
  const id = parseId(rawId);
  if (id === null) return undefined;
  return getWorkout(await getCurrentUserId(), id);
});

export async function generateMetadata({ params }: PageProps<"/workouts/[id]">): Promise<Metadata> {
  const workout = await loadWorkout((await params).id);
  return { title: workout ? `Workout of ${formatDay(workout.date)}` : "Workout not found" };
}

export default async function WorkoutPage({ params }: PageProps<"/workouts/[id]">) {
  const workout = await loadWorkout((await params).id);
  if (!workout) notFound();

  const exercises = (await getExercises()).map(({ slug, name }) => ({ slug, name }));
  const volume = workout.sets.reduce((total, set) => total + set.reps * set.weightKg, 0);

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <Link href="/workouts" className="underline">
        &larr; Back to workouts
      </Link>
      <h1 className="mt-6 text-3xl font-bold">{formatDay(workout.date)}</h1>
      {workout.notes && <p className="mt-2">{workout.notes}</p>}
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        {workout.sets.length} {workout.sets.length === 1 ? "set" : "sets"} · {volume.toLocaleString("en-GB")} kg
        lifted in total
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <KudosButton workoutId={workout.id} initialKudos={workout.kudos} />
        <WorkoutForm workout={workout} />
        <DeleteWorkout workoutId={workout.id} />
      </div>

      <h2 className="mt-8 text-xl font-semibold">Sets</h2>
      {workout.sets.length === 0 ? (
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">No sets yet: add the first one below.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {workout.sets.map((set) => (
            <SetRow key={set.id} workoutId={workout.id} set={set} exercises={exercises} />
          ))}
        </ul>
      )}

      <section className="mt-8 rounded border p-4">
        <h2 className="mb-3 text-xl font-semibold">Add a set</h2>
        <SetForm workoutId={workout.id} exercises={exercises} />
      </section>
    </main>
  );
}
