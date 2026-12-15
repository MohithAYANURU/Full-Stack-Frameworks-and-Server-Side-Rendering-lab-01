# Setting up LiftLog

These steps take a fresh clone to the running production app in about 5 minutes. Every command runs at the root of the project.

## What you need

| Tool | Version | Check with |
|---|---|---|
| Node.js | 20.19 or newer (22 LTS recommended) | `node -v` |
| Docker Desktop | Started, engine running | `docker run --rm hello-world` |
| Git | Any recent version | `git --version` |

The first `docker compose up` downloads the `postgres:17` image (about 150 MB). `npm run build` downloads the Geist font from Google Fonts, so it needs internet access.

## 1. Get the code

```bash
git clone https://github.com/MohithAYANURU/Full-Stack-Frameworks-and-Server-Side-Rendering-lab-01.git liftlog
cd liftlog
git checkout milestone-3
```

## 2. Start the database

```bash
docker compose up -d
docker compose ps
```

`docker compose ps` must show the service `db` as `running`, with `127.0.0.1:5434->5432/tcp`.

The database runs on port **5434** (not the default 5432), so it does not clash with a PostgreSQL already installed on the computer. Database: `liftlog`, user `postgres`, password `postgres`.

## 3. Create the `.env` file

```bash
cp .env.example .env
```

It contains one line, the connection string of the database of step 2:

```text
DATABASE_URL="postgresql://postgres:postgres@localhost:5434/liftlog"
```

## 4. Install, create the tables, fill them

```bash
npm ci
npx prisma migrate deploy
npm run reset-data
```

| Command | What it does | Expected output |
|---|---|---|
| `npm ci` | Installs the exact versions of `package-lock.json`, then runs `prisma generate` (the `postinstall` script) | `✔ Generated Prisma Client (7.10.1) to ./generated/prisma` |
| `npx prisma migrate deploy` | Runs the SQL of `prisma/migrations/` to create the 4 tables | `All migrations have been successfully applied.` |
| `npm run reset-data` | Empties the tables, then inserts `data/seed/*.json` | `Seeded 1 user, 10 exercises, 3 workouts, 8 sets` |

## 5. Check, build and start

```bash
npm run lint
npm run build
npm start
```

The database must be running during `npm run build`: the exercise pages are prerendered from it. Then open [http://localhost:3000](http://localhost:3000).

To remove the simulated 0.5 s delay of the exercise pages, build with `DEMO_LATENCY_MS=0 npm run build` (in PowerShell: `$env:DEMO_LATENCY_MS=0; npm run build`).

## Windows PowerShell

The commands are the same, typed one per line. Two differences:

* `cp .env.example .env` works in PowerShell; in `cmd.exe` use `copy .env.example .env`
* To try the API, use `curl.exe`, not `curl` (in PowerShell, `curl` is another command), or use Git Bash

## What to look at

| URL | What it shows |
|---|---|
| `/workouts` | The list of workouts, fetched by the browser from `GET /api/workouts`, and the form to log a new workout |
| `/workouts/1` | One workout: add, edit and delete sets; edit or delete the workout; kudos |
| `/workouts/99` | 404: unknown workout |
| `/exercises` | The exercise library, prerendered, and the form to add an exercise (a duplicate name gives a 409) |
| `/exercises/bench-press` | One exercise; `/exercises/unknown` gives a 404 |

There is no login, as the course brief allows: every request acts as the demo user created by the seed. The routes, their status codes and one `curl` command per route are in [`README.md`](README.md).

To go back to the seed data at any time: `npm run reset-data`. To look at the tables: `npx prisma studio`.

## When something goes wrong

| Symptom | Fix |
|---|---|
| `Cannot connect to the Docker daemon` or `dockerDesktopLinuxEngine` | Start Docker Desktop and wait until the engine is running, then `docker compose up -d` |
| `port is already allocated` with `docker compose up -d` | Port 5434 is taken: in `compose.yaml` use `"127.0.0.1:5435:5432"`, and port `5435` in `.env` |
| `P1000: Authentication failed` | Prisma reached another PostgreSQL: check that `.env` says port `5434` and that `docker compose ps` shows the container running |
| `The datasource.url property is required` | The `.env` file is missing: `cp .env.example .env` |
| `Cannot find module '.../generated/prisma/client'` | `npx prisma generate` |
| `ECONNREFUSED`, or `Failed to collect page data` during the build | The database is stopped: `docker compose up -d`, then build again |
| `Port 3000 is in use` | Stop the other app, or `npx next start -p 3001` |
| `Failed to fetch font Geist` during the build | No internet access: the build downloads the font once |

## Without Docker

Create a free PostgreSQL database on [Neon](https://neon.tech), put its connection string in `.env` instead of the local one, skip step 2, and follow the other steps unchanged:

```text
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"
```

## Clean up

```bash
docker compose down -v
```

This stops the database and deletes its data.
