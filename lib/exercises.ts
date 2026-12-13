import "server-only";
import { cache } from "react";
import { hasCode } from "@/lib/db-errors";
import { prisma } from "@/lib/prisma";

export type Exercise = {
  slug: string;
  name: string;
  muscleGroup: string;
  description: string;
};

export type ExerciseInput = Pick<Exercise, "name" | "muscleGroup" | "description">;

const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 500);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// The columns the app shows: the id stays inside the database layer
const exerciseFields = { slug: true, name: true, muscleGroup: true, description: true } as const;

export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getExercises(): Promise<Exercise[]> {
  await wait(LATENCY_MS);
  return prisma.exercise.findMany({ select: exerciseFields, orderBy: { name: "asc" } });
}

// cache(): generateMetadata and the page run one query per request, not two
export const getExercise = cache(async (slug: string): Promise<Exercise | undefined> => {
  await wait(LATENCY_MS);
  return (
    (await prisma.exercise.findUnique({ where: { slug }, select: exerciseFields })) ?? undefined
  );
});

export async function getExerciseId(slug: string): Promise<number | undefined> {
  const row = await prisma.exercise.findUnique({ where: { slug }, select: { id: true } });
  return row?.id;
}

// null: an exercise with the same name or slug exists already (P2002, a 409 for the API)
export async function createExercise(input: ExerciseInput): Promise<Exercise | null> {
  try {
    return await prisma.exercise.create({
      data: { ...input, slug: slugify(input.name) },
      select: exerciseFields,
    });
  } catch (err) {
    if (hasCode(err, "P2002")) return null;
    throw err;
  }
}
