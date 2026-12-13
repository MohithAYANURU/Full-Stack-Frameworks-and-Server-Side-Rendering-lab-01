"use client";

import { useState } from "react";
import { readError, secondaryButton } from "@/components/form-ui";

// POST /api/workouts/[id]/kudos: the server adds one with increment and returns the new count
export function KudosButton({ workoutId, initialKudos }: { workoutId: number; initialKudos: number }) {
  const [kudos, setKudos] = useState(initialKudos);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/workouts/${workoutId}/kudos`, { method: "POST" });
      if (res.ok) {
        const body: { kudos: number } = await res.json();
        setKudos(body.kudos);
        return;
      }
      setError((await readError(res)).error);
    } catch {
      setError("Network error: try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={() => void onClick()} disabled={pending} className={secondaryButton}>
        👏 Kudos ({kudos})
      </button>
      {error && (
        <span role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}
