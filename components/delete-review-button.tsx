"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ApiError = { error: string };

export function DeleteReviewButton({
  movieId,
  reviewId,
}: {
  movieId: number;
  reviewId: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/movies/${movieId}/reviews/${reviewId}`, {
        method: "DELETE",
      });
      if (res.status === 204) {
        router.refresh();
      } else {
        const body: ApiError = await res.json();
        setError(body.error);
      }
    } catch {
      setError("Network error");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="text-sm underline disabled:opacity-60"
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
      {error && (
        <span role="alert" className="ml-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </span>
      )}
    </>
  );
}
