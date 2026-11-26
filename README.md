# Movie Night

Movie Night is a Next.js app that serves its movie data through Route Handlers. The client-rendered page calls the same-origin API, and votes and reviews are stored in JSON files under `data/`.

## Run locally

```bash
npm install
npm run reset-data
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

After testing writes, restore the seed data with `npm run reset-data`. Build and run the production app with `npm run build` and `npm start`; static movie pages are generated at build time and revalidated when a review changes.
