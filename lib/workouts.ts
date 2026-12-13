import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { hasCode } from "@/lib/db-errors";
import { prisma } from "@/lib/prisma";

// What the API and the pages use: plain JSON values, no Date and no Decimal
export type WorkoutSummary = {
  id: number;
  date: string; // YYYY-MM-DD
  notes: string;
  kudos: number;
  setCount: number;
};

export type WorkoutSet = {
  id: number;
  reps: number;
  weightKg: number;
  exercise: { slug: string; name: string };
};

export type WorkoutDetail = Omit<WorkoutSummary, "setCount"> & { sets: WorkoutSet[] };

export type WorkoutInput = { date: string; notes: string };
export type SetInput = { exerciseId: number; reps: number; weightKg: number };

const setSelect = {
  id: true,
  reps: true,
  weightKg: true,
  exercise: { select: { slug: true, name: true } },
} satisfies Prisma.WorkoutSetSelect;

type SetRow = Prisma.WorkoutSetGetPayload<{ select: typeof setSelect }>;

const workoutSelect = {
  id: true,
  date: true,
  notes: true,
  kudos: true,
  sets: { select: setSelect, orderBy: { id: "asc" } },
} satisfies Prisma.WorkoutSelect;

type WorkoutRow = Prisma.WorkoutGetPayload<{ select: typeof workoutSelect }>;

// A DATE column comes back as midnight UTC
function toDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function fromDay(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

function toSet(row: SetRow): WorkoutSet {
  return { ...row, weightKg: row.weightKg.toNumber() };
}

function toDetail(row: WorkoutRow): WorkoutDetail {
  return { ...row, date: toDay(row.date), sets: row.sets.map(toSet) };
}

export async function getWorkouts(userId: number): Promise<WorkoutSummary[]> {
  const rows = await prisma.workout.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    select: { id: true, date: true, notes: true, kudos: true, _count: { select: { sets: true } } },
  });
  return rows.map(({ _count, ...row }) => ({ ...row, date: toDay(row.date), setCount: _count.sets }));
}

// undefined: no such workout for this user
export async function getWorkout(userId: number, id: number): Promise<WorkoutDetail | undefined> {
  const row = await prisma.workout.findFirst({ where: { id, userId }, select: workoutSelect });
  return row ? toDetail(row) : undefined;
}

export async function createWorkout(userId: number, input: WorkoutInput): Promise<WorkoutDetail> {
  const row = await prisma.workout.create({
    data: { userId, date: fromDay(input.date), notes: input.notes },
    select: workoutSelect,
  });
  return toDetail(row);
}

// userId in the where: a user can only change their own workouts
export async function updateWorkout(
  userId: number,
  id: number,
  input: WorkoutInput,
): Promise<WorkoutDetail | undefined> {
  try {
    const row = await prisma.workout.update({
      where: { id, userId },
      data: { date: fromDay(input.date), notes: input.notes },
      select: workoutSelect,
    });
    return toDetail(row);
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

// The sets go with it: onDelete: Cascade in the schema
export async function deleteWorkout(userId: number, id: number): Promise<boolean> {
  const { count } = await prisma.workout.deleteMany({ where: { id, userId } });
  return count === 1;
}

// One more kudos: one UPDATE ... SET kudos = kudos + 1, never read then written.
// Anyone who sees a workout can give kudos, so there is no userId here.
export async function addKudos(id: number): Promise<{ id: number; kudos: number } | undefined> {
  try {
    return await prisma.workout.update({
      where: { id },
      data: { kudos: { increment: 1 } },
      select: { id: true, kudos: true },
    });
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

// undefined: no such workout for this user
export async function addSet(
  userId: number,
  workoutId: number,
  input: SetInput,
): Promise<WorkoutSet | undefined> {
  const owned = await prisma.workout.count({ where: { id: workoutId, userId } });
  if (owned === 0) return undefined;
  try {
    return toSet(await prisma.workoutSet.create({ data: { workoutId, ...input }, select: setSelect }));
  } catch (err) {
    // The workout was deleted between the check and the insert
    if (hasCode(err, "P2003")) return undefined;
    throw err;
  }
}

// undefined: no such set in this workout of this user
export async function updateSet(
  userId: number,
  workoutId: number,
  setId: number,
  input: SetInput,
): Promise<WorkoutSet | undefined> {
  try {
    const row = await prisma.workoutSet.update({
      where: { id: setId, workoutId, workout: { userId } },
      data: input,
      select: setSelect,
    });
    return toSet(row);
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

export async function deleteSet(userId: number, workoutId: number, setId: number): Promise<boolean> {
  const { count } = await prisma.workoutSet.deleteMany({
    where: { id: setId, workoutId, workout: { userId } },
  });
  return count === 1;
}
