"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  FieldError,
  fieldProps,
  FormError,
  inputClass,
  primaryButton,
  readError,
  secondaryButton,
} from "@/components/form-ui";

// Edits the date and the notes of a workout: PUT /api/workouts/[id]
export function WorkoutForm({
  workout,
}: {
  workout: { id: number; date: string; notes: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch(`/api/workouts/${workout.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: form.get("date"), notes: form.get("notes") }),
      });
      if (res.ok) {
        setOpen(false);
        router.refresh();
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

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={secondaryButton}>
        Edit date and notes
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-4 w-full space-y-3 rounded border p-4">
      <div>
        <label htmlFor="workout-date" className="block font-medium">
          Date
        </label>
        <input
          type="date"
          defaultValue={workout.date}
          {...fieldProps("date", fields, "workout-")}
          className={inputClass}
        />
        <FieldError name="date" fields={fields} idPrefix="workout-" />
      </div>
      <div>
        <label htmlFor="workout-notes" className="block font-medium">
          Notes
        </label>
        <textarea
          rows={2}
          defaultValue={workout.notes}
          {...fieldProps("notes", fields, "workout-")}
          className={inputClass}
        />
        <FieldError name="notes" fields={fields} idPrefix="workout-" />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>
          Cancel
        </button>
      </div>
      <FormError message={error} />
    </form>
  );
}
