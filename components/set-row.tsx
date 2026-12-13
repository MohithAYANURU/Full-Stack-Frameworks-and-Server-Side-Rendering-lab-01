"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DeleteButton } from "@/components/delete-button";
import { secondaryButton } from "@/components/form-ui";
import { SetForm } from "@/components/set-form";

type Set = { id: number; reps: number; weightKg: number; exercise: { slug: string; name: string } };

export function SetRow({
  workoutId,
  set,
  exercises,
}: {
  workoutId: number;
  set: Set;
  exercises: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="rounded border p-4">
        <SetForm workoutId={workoutId} exercises={exercises} set={set} onDone={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded border p-4">
      <span>
        <span className="font-semibold">{set.exercise.name}</span>: {set.reps} ×{" "}
        {set.weightKg === 0 ? "bodyweight" : `${set.weightKg} kg`}
      </span>
      <span className="flex gap-2">
        <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
          Edit
        </button>
        <DeleteButton
          url={`/api/workouts/${workoutId}/sets/${set.id}`}
          label="Delete"
          onDeleted={() => router.refresh()}
        />
      </span>
    </li>
  );
}
