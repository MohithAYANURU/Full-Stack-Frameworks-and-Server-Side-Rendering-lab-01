"use client";

import { useState } from "react";
import { readError, secondaryButton } from "@/components/form-ui";

// A DELETE with a second click to confirm, instead of a browser dialog
export function DeleteButton({
  url,
  label,
  onDeleted,
}: {
  url: string;
  label: string;
  onDeleted: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(url, { method: "DELETE" });
      if (res.status === 204) {
        onDeleted();
        return;
      }
      setError((await readError(res)).error);
    } catch {
      setError("Network error: try again.");
    } finally {
      setPending(false);
      setConfirming(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {confirming ? (
        <>
          <button
            type="button"
            onClick={() => void onDelete()}
            disabled={pending}
            className={`${secondaryButton} border-red-700 text-red-700 dark:border-red-400 dark:text-red-400`}
          >
            {pending ? "Deleting..." : `Yes, ${label.toLowerCase()}`}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className={secondaryButton}>
            Keep it
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className={secondaryButton}>
          {label}
        </button>
      )}
      {error && (
        <span role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}
