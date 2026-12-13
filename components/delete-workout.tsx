"use client";

import { useRouter } from "next/navigation";
import { DeleteButton } from "@/components/delete-button";

export function DeleteWorkout({ workoutId }: { workoutId: number }) {
  const router = useRouter();
  return (
    <DeleteButton
      url={`/api/workouts/${workoutId}`}
      label="Delete the workout"
      onDeleted={() => {
        router.push("/workouts");
        router.refresh();
      }}
    />
  );
}
