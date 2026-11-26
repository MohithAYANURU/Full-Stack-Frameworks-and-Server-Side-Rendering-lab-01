"use client";

import { useState } from "react";

type VoteResponse = { movieId?: number; count?: number; error?: string };

export function VoteButton({ movieId }: { movieId: number }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function vote() {
    setPending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });
      const body: VoteResponse = await res.json();
      if (!res.ok) {
        setMessage(body.error ?? `The API answered ${res.status}`);
      } else if (typeof body.count === "number") {
        setMessage(`Thanks! ${body.count} votes now.`);
      } else {
        setMessage("The API returned an unexpected response.");
      }
    } catch {
      setMessage("Network error: try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={vote}
        disabled={pending}
        className="rounded bg-zinc-900 px-4 py-2 font-semibold text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Voting..." : "Vote for tonight"}
      </button>
      <p aria-live="polite" className="mt-2 text-sm">
        {message}
      </p>
    </div>
  );
}
