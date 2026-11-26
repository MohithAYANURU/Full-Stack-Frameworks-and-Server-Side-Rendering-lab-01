# Lab 5, part 1

1. `/api/movies/abc` returns 400 because the path parameter is not a positive whole-number ID. `/api/movies/99` has a valid ID format, but no movie with that ID exists, so it returns 404. This lets a client distinguish a malformed request from a valid request for a missing resource.
2. `TopMovies` calls `getMovies()` and `getVotes()` directly because it is a Server Component. Calling the app's own API would add an unnecessary HTTP request and can fail during build or rendering when no server is listening at that URL.
3. `/movies-client` and `/api/movies` share the same origin, so the browser can use a relative URL and needs neither a public API URL nor CORS permission. `POST /api/movies` returns 405 because that route only exports `GET`.

# Lab 5, part 2

1. The API validates ratings because requests can be sent without using the form, and clients cannot be trusted to enforce the rules. For example: `curl -i -X POST -H "Content-Type: application/json" -d '{"author":"Sam","rating":7,"text":"A review sent without the form."}' http://localhost:3000/api/movies/2/reviews`.
2. Without `revalidatePath`, a new review is written to the JSON file but the statically generated movie page can continue serving its cached version. `router.refresh()` asks Next.js for the current route's server-rendered result; it does not itself invalidate the cached page, which is why the API handler also calls `revalidatePath`.
3. When Prisma replaces the JSON files, the data access and persistence code in `lib/movies.ts` changes. The Route Handlers, validation, and UI components can keep using the same functions and types, so they do not need to know how the data is stored.
