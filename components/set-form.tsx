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

type ExerciseOption = { slug: string; name: string };
type InitialSet = { id: number; reps: number; weightKg: number; exercise: { slug: string } };

// Adds a set (POST /api/workouts/[id]/sets) or, with `set`, edits it (PUT .../sets/[setId])
export function SetForm({
  workoutId,
  exercises,
  set,
  onDone,
}: {
  workoutId: number;
  exercises: ExerciseOption[];
  set?: InitialSet;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const prefix = set ? `set-${set.id}-` : "new-set-";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setError(null);
    setFields({});
    try {
      const url = set
        ? `/api/workouts/${workoutId}/sets/${set.id}`
        : `/api/workouts/${workoutId}/sets`;
      const res = await fetch(url, {
        method: set ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseSlug: form.get("exerciseSlug"),
          reps: Number(form.get("reps")),
          weightKg: Number(form.get("weightKg")),
        }),
      });
      if (res.ok) {
        if (!set) formElement.reset();
        onDone?.();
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

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      <div>
        <label htmlFor={`${prefix}exerciseSlug`} className="block font-medium">
          Exercise
        </label>
        <select
          {...fieldProps("exerciseSlug", fields, prefix)}
          defaultValue={set?.exercise.slug ?? ""}
          className={inputClass}
        >
          <option value="" disabled>
            Choose an exercise
          </option>
          {exercises.map((exercise) => (
            <option key={exercise.slug} value={exercise.slug}>
              {exercise.name}
            </option>
          ))}
        </select>
        <FieldError name="exerciseSlug" fields={fields} idPrefix={prefix} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${prefix}reps`} className="block font-medium">
            Reps
          </label>
          <input
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            defaultValue={set?.reps}
            {...fieldProps("reps", fields, prefix)}
            className={inputClass}
          />
          <FieldError name="reps" fields={fields} idPrefix={prefix} />
        </div>
        <div>
          <label htmlFor={`${prefix}weightKg`} className="block font-medium">
            Weight (kg)
          </label>
          <input
            type="number"
            min={0}
            step={0.25}
            inputMode="decimal"
            defaultValue={set?.weightKg}
            {...fieldProps("weightKg", fields, prefix)}
            className={inputClass}
          />
          <FieldError name="weightKg" fields={fields} idPrefix={prefix} />
        </div>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving..." : set ? "Save the set" : "Add the set"}
        </button>
        {onDone && set && (
          <button type="button" onClick={onDone} className={secondaryButton}>
            Cancel
          </button>
        )}
      </div>
      <FormError message={error} />
    </form>
  );
}
