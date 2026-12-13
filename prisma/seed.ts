// npm run reset-data: empties every table, then inserts data/seed/*.json.
// Runs outside Next.js, so it creates its own client instead of importing lib/prisma.ts.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function seed<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(`data/seed/${file}`, "utf8"));
}

type SeedUser = { email: string; username: string };
type SeedExercise = { slug: string; name: string; muscleGroup: string; description: string };
type SeedSet = { exercise: string; reps: number; weightKg: number };
type SeedWorkout = { date: string; notes: string; kudos: number; sets: SeedSet[] };

async function main() {
  const users = await seed<SeedUser[]>("users.json");
  const exercises = await seed<SeedExercise[]>("exercises.json");
  const workouts = await seed<SeedWorkout[]>("workouts.json");

  await prisma.$executeRaw`TRUNCATE TABLE "WorkoutSet", "Workout", "Exercise", "User" RESTART IDENTITY`;
  await prisma.user.createMany({ data: users });
  await prisma.exercise.createMany({ data: exercises });

  // Every seeded workout belongs to the first user, the demo user of the app
  const owner = await prisma.user.findUniqueOrThrow({ where: { username: users[0].username } });
  const exerciseIds = new Map(
    (await prisma.exercise.findMany()).map((exercise) => [exercise.slug, exercise.id]),
  );

  let setCount = 0;
  for (const workout of workouts) {
    await prisma.workout.create({
      data: {
        userId: owner.id,
        date: new Date(`${workout.date}T00:00:00Z`),
        notes: workout.notes,
        kudos: workout.kudos,
        sets: {
          create: workout.sets.map((set) => {
            const exerciseId = exerciseIds.get(set.exercise);
            if (!exerciseId) throw new Error(`Unknown exercise in workouts.json: ${set.exercise}`);
            return { exerciseId, reps: set.reps, weightKg: set.weightKg };
          }),
        },
      },
    });
    setCount += workout.sets.length;
  }

  console.log(
    `Seeded ${users.length} user, ${exercises.length} exercises, ${workouts.length} workouts, ${setCount} sets`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
