# LiftLog

LiftLog is a workout tracker built with Next.js. Lifters log their workouts and the sets of each workout (exercise, reps, weight), browse an exercise library, and give kudos to a workout. The data lives in PostgreSQL, through Prisma, and the browser reads and writes it through the Route Handlers of the app.

There is no login, as the course brief allows: every request acts as the demo user created by the seed (`lib/current-user.ts`).

**To run the app, follow [`SETUP.md`](SETUP.md)**: every step, the expected output, and the fixes for common problems.

## Run from a fresh clone

Docker Desktop must be running. On Windows, use Git Bash (or run the commands one by one in PowerShell).

```bash
git clone https://github.com/MohithAYANURU/Full-Stack-Frameworks-and-Server-Side-Rendering-lab-01.git liftlog
cd liftlog
git checkout milestone-3
docker compose up -d          # PostgreSQL 17 on localhost:5434, database "liftlog"
cp .env.example .env          # DATABASE_URL
npm ci                        # postinstall runs prisma generate
npx prisma migrate deploy     # creates the tables from prisma/migrations
npm run reset-data            # seeds data/seed/*.json: 1 user, 10 exercises, 3 workouts, 8 sets
npm run build                 # the database must be running: the build reads it
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set `DEMO_LATENCY_MS=0` to remove the simulated delay of the exercise pages.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run db:migrate` | `prisma migrate dev`: create a migration after a change of `prisma/schema.prisma` |
| `npm run reset-data` | `prisma db seed`: empty the tables and insert `data/seed/*.json` again |

## Data model

| Model | Main fields | Relations |
|---|---|---|
| `User` | `email` (unique), `username` (unique) | has many `Workout`, `onDelete: Cascade` |
| `Exercise` | `slug` (unique), `name` (unique), `muscleGroup`, `description` | has many `WorkoutSet`, `onDelete: Restrict`: an exercise used in a workout cannot be deleted |
| `Workout` | `date` (a `DATE`), `notes`, `kudos` (written with `increment`) | belongs to a `User`; has many `WorkoutSet`, `onDelete: Cascade` |
| `WorkoutSet` | `reps`, `weightKg` (`Decimal(6,2)`) | belongs to a `Workout` and an `Exercise` |

## Pages

| URL | Rendering | Content |
|---|---|---|
| `/` | Static | Landing page |
| `/exercises` | Static, revalidated when an exercise is added | Exercise library, and the form to add an exercise |
| `/exercises/[slug]` | SSG with `generateStaticParams`; new slugs on demand; 404 for an unknown slug | One exercise |
| `/workouts` | Static shell, list fetched by the browser from `GET /api/workouts` | The workouts, and the form to log one |
| `/workouts/[id]` | Dynamic (SSR), private to the user; 404 for an unknown id | One workout: its sets, add, edit and delete a set, edit or delete the workout, kudos |

Server Components read the data through `lib/` directly; only Client Components call the API.

## API

Every error has the same JSON shape: `{ "error": "message" }`, plus `"fields": { "field": "message" }` for a 422 or a 409. A 500 gives no details.

| Method | URL | Body | Responses |
|---|---|---|---|
| GET | `/api/exercises` | none | `200` array of exercises |
| POST | `/api/exercises` | `{ "name", "muscleGroup", "description" }` | `201` the exercise; `400` malformed JSON; `422` invalid fields; `409` the name or its slug exists |
| GET | `/api/workouts` | none | `200` array of `{ id, date, notes, kudos, setCount }`, newest first |
| POST | `/api/workouts` | `{ "date": "YYYY-MM-DD", "notes"?: string }` | `201` the workout; `400`; `422` (invalid or future date, notes over 500 characters) |
| GET | `/api/workouts/[id]` | none | `200` the workout with its sets; `400` bad id; `404` |
| PUT | `/api/workouts/[id]` | `{ "date", "notes"? }` | `200`; `400`; `404`; `422` |
| DELETE | `/api/workouts/[id]` | none | `204`, its sets are deleted too; `400`; `404` |
| POST | `/api/workouts/[id]/sets` | `{ "exerciseSlug", "reps", "weightKg" }` | `201` the set; `400`; `404` no such workout; `422` (unknown exercise, reps 1 to 1000, weight 0 to 1000 kg with at most 2 decimals) |
| PUT | `/api/workouts/[id]/sets/[setId]` | `{ "exerciseSlug", "reps", "weightKg" }` | `200`; `400`; `404` no such set in this workout; `422` |
| DELETE | `/api/workouts/[id]/sets/[setId]` | none | `204`; `400`; `404` |
| POST | `/api/workouts/[id]/kudos` | none | `200` `{ id, kudos }`, one more kudos; `400`; `404` |

Try each route, with the app running and after `npm run reset-data`:

```bash
curl -i http://localhost:3000/api/exercises
curl -i -X POST -H "Content-Type: application/json" -d '{"name":"Hip Thrust","muscleGroup":"Legs","description":"A glute bridge with a barbell across the hips."}' http://localhost:3000/api/exercises
curl -i http://localhost:3000/api/workouts
curl -i -X POST -H "Content-Type: application/json" -d '{"date":"2026-12-12","notes":"Upper body"}' http://localhost:3000/api/workouts
curl -i http://localhost:3000/api/workouts/4
curl -i -X PUT -H "Content-Type: application/json" -d '{"date":"2026-12-13","notes":"Upper body, moved"}' http://localhost:3000/api/workouts/4
curl -i -X POST -H "Content-Type: application/json" -d '{"exerciseSlug":"bench-press","reps":8,"weightKg":60}' http://localhost:3000/api/workouts/4/sets
curl -i -X PUT -H "Content-Type: application/json" -d '{"exerciseSlug":"bench-press","reps":10,"weightKg":62.5}' http://localhost:3000/api/workouts/4/sets/9
curl -i -X DELETE http://localhost:3000/api/workouts/4/sets/9
curl -i -X POST http://localhost:3000/api/workouts/4/kudos
curl -i -X DELETE http://localhost:3000/api/workouts/4
```

The kudos are written with `increment`, never read then written: 20 requests at the same time give 20 more kudos.

```bash
seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w '%{http_code}\n' -X POST http://localhost:3000/api/workouts/2/kudos | sort | uniq -c
```
