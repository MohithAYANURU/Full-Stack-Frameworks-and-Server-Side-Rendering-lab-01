import type { Metadata } from "next";
import { WorkoutsClient } from "@/components/workouts-client";

export const metadata: Metadata = {
  title: "Workouts",
  description: "Log your workouts and see your training history",
};

// A static shell: the list is fetched by the browser from /api/workouts
export default function WorkoutsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-3xl font-bold">Workouts</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Log a session, then add your sets to it.
      </p>
      <WorkoutsClient />
    </main>
  );
}
