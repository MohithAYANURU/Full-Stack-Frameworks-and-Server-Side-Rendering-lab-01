"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  FieldError,
  fieldProps,
  FormError,
  inputClass,
  primaryButton,
  readError,
} from "@/components/form-ui";
import { formatDay } from "@/lib/format";

type WorkoutSummary = { id: number; date: string; notes: string; kudos: number; setCount: number };

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; workouts: WorkoutSummary[] };

function today(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

// The list of workouts, fetched by the browser from GET /api/workouts,
// and the form that creates one with POST /api/workouts
export function WorkoutsClient() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/workouts", { cache: "no-store" });
      if (!res.ok) {
        setState({ status: "error", message: (await readError(res)).error });
        return;
      }
      setState({ status: "ready", workouts: await res.json() });
    } catch {
      setState({ status: "error", message: "Network error: check your connection." });
    }
  }, []);

  useEffect(() => {
    // Fetch on mount: the state updates happen after the request, not during the effect
    void (async () => load())();
  }, [load]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: form.get("date"), notes: form.get("notes") }),
      });
      if (res.status === 201) {
        const workout: { id: number } = await res.json();
        router.push(`/workouts/${workout.id}`);
        return;
      }
      const body = await readError(res);
      setError(body.error);
      setFields(body.fields ?? {});
    } catch {
      setError("Network error: try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-3 rounded border p-4">
        <h2 className="text-xl font-semibold">Log a new workout</h2>
        <div>
          <label htmlFor="date" className="block font-medium">
            Date
          </label>
          <input type="date" defaultValue={today()} {...fieldProps("date", fields)} className={inputClass} />
          <FieldError name="date" fields={fields} />
        </div>
        <div>
          <label htmlFor="notes" className="block font-medium">
            Notes (optional)
          </label>
          <textarea rows={2} {...fieldProps("notes", fields)} className={inputClass} />
          <FieldError name="notes" fields={fields} />
        </div>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Creating..." : "Start the workout"}
        </button>
        <FormError message={error} />
      </form>

      <h2 className="mt-8 text-xl font-semibold">Your workouts</h2>
      {state.status === "loading" && (
        <p className="mt-3 animate-pulse text-zinc-600 dark:text-zinc-400">Loading workouts...</p>
      )}
      {state.status === "error" && (
        <div role="alert" className="mt-3">
          <p className="text-red-700 dark:text-red-400">Could not load the workouts: {state.message}</p>
          <button type="button" onClick={() => void load()} className="mt-2 rounded border px-4 py-2">
            Try again
          </button>
        </div>
      )}
      {state.status === "ready" && state.workouts.length === 0 && (
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          No workouts yet. Log your first one with the form above.
        </p>
      )}
      {state.status === "ready" && state.workouts.length > 0 && (
        <ul className="mt-3 space-y-3">
          {state.workouts.map((workout) => (
            <li key={workout.id} className="rounded border p-4">
              <Link href={`/workouts/${workout.id}`} className="font-semibold underline">
                {formatDay(workout.date)}
              </Link>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {workout.setCount} {workout.setCount === 1 ? "set" : "sets"} · {workout.kudos} kudos
              </p>
              {workout.notes && <p className="mt-1">{workout.notes}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
