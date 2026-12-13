# Movie Night

Movie Night is a Next.js app that serves its movie data through Route Handlers. The client-rendered page calls the same-origin API, and movies, votes and reviews are stored in PostgreSQL through Prisma.

## Run locally

Docker Desktop must be running.

```bash
docker compose up -d        # PostgreSQL 17 on localhost:5433
cp .env.example .env        # DATABASE_URL
npm ci                      # postinstall runs prisma generate
npx prisma migrate deploy   # creates the tables
npm run reset-data          # seeds data/seed/*.json
npm run dev
```

Set `DEMO_LATENCY_MS=0` to disable the simulated data delay.

## Routes

| Method | URL | Purpose |
|---|---|---|
| GET | `/api/movies` | List movies; optionally filter with `?genre=Sci-Fi` |
| GET | `/api/movies/[id]` | Read one movie |
| GET, POST | `/api/votes` | Read vote totals or vote for a movie |
| GET, POST | `/api/movies/[id]/reviews` | List or create movie reviews |
| PUT, DELETE | `/api/movies/[id]/reviews/[reviewId]` | Update or delete a review |

Try each route from Git Bash:

```bash
curl -i http://localhost:3000/api/movies
curl -i http://localhost:3000/api/movies/2
curl -i http://localhost:3000/api/votes
curl -i -X POST -H "Content-Type: application/json" -d '{"movieId":2}' http://localhost:3000/api/votes
curl -i http://localhost:3000/api/movies/2/reviews
curl -i -X POST -H "Content-Type: application/json" -d '{"author":"Sam","rating":4,"text":"Great dream heist."}' http://localhost:3000/api/movies/2/reviews
curl -i -X PUT -H "Content-Type: application/json" -d '{"author":"Sam","rating":5,"text":"Even better the second time."}' http://localhost:3000/api/movies/2/reviews/1
curl -i -X DELETE http://localhost:3000/api/movies/2/reviews/1
```

After testing writes, restore the seed data with `npm run reset-data`. Build and run the production app with `npm run build` and `npm start` while the database is running; static movie pages are generated from the database at build time and revalidated when a review changes.

## Milestone 2 read/write routes

The client-rendered `/movies-client` page calls `GET /api/movies`; the vote button on a movie page calls `POST /api/votes`. Both use same-origin URLs. Server Components read data through `lib/movies.ts` directly instead of making HTTP requests to this app's own API.

| Method | URL | Request | Responses |
|---|---|---|---|
| GET | `/api/movies` | Optional `genre` query parameter; no body | `200` with a movie array; `400` if `genre` is empty; `500` on a server error |
| POST | `/api/votes` | JSON: `{"movieId":2}` | `201` with the updated vote; `400` for malformed JSON; `422` for invalid fields; `404` if the movie does not exist; `500` on a server error |

The client pages handle loading, error, empty, and success states. Review writes call `revalidatePath`, and the review form calls `router.refresh()` so the movie page shows the updated list.
