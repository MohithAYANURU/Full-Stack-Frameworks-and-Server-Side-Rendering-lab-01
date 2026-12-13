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
} from "@/components/form-ui";
import { MUSCLE_GROUPS } from "@/lib/muscle-groups";

// POST /api/exercises: 201, 422 with one message per field, or 409 for a name that exists
export function NewExerciseForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setError(null);
    setFields({});
    setCreated(null);
    try {
      const res = await fetch("/api/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          muscleGroup: form.get("muscleGroup"),
          description: form.get("description"),
        }),
      });
      if (res.status === 201) {
        const exercise: { name: string } = await res.json();
        formElement.reset();
        setCreated(exercise.name);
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
    <form onSubmit={onSubmit} noValidate className="mt-8 space-y-3 rounded border p-4">
      <h2 className="text-xl font-semibold">Add an exercise</h2>
      <div>
        <label htmlFor="name" className="block font-medium">
          Name
        </label>
        <input {...fieldProps("name", fields)} className={inputClass} />
        <FieldError name="name" fields={fields} />
      </div>
      <div>
        <label htmlFor="muscleGroup" className="block font-medium">
          Muscle group
        </label>
        <select {...fieldProps("muscleGroup", fields)} defaultValue="" className={inputClass}>
          <option value="" disabled>
            Choose a muscle group
          </option>
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
        <FieldError name="muscleGroup" fields={fields} />
      </div>
      <div>
        <label htmlFor="description" className="block font-medium">
          Description
        </label>
        <textarea rows={2} {...fieldProps("description", fields)} className={inputClass} />
        <FieldError name="description" fields={fields} />
      </div>
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Adding..." : "Add the exercise"}
      </button>
      {created && <p role="status">{created} was added to the library.</p>}
      <FormError message={error} />
    </form>
  );
}
