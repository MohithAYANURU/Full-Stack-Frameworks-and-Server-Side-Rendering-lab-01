import type { ReviewInput } from "@/lib/movies";

export type FieldErrors = Record<string, string>;

export type Validation<T> =
  | { ok: true; data: T }
  | { ok: false; fields: FieldErrors };

function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function validateVoteInput(body: unknown): Validation<{ movieId: number }> {
  const { movieId } = asObject(body);
  if (!isPositiveInteger(movieId)) {
    return { ok: false, fields: { movieId: "A positive whole number, for example 2" } };
  }
  return { ok: true, data: { movieId } };
}

export function validateReviewInput(body: unknown): Validation<ReviewInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const author = typeof input.author === "string" ? input.author.trim() : "";
  if (author.length < 2 || author.length > 40) {
    fields.author = "Between 2 and 40 characters";
  }

  const ratingValue = input.rating;
  const rating =
    isPositiveInteger(ratingValue) && ratingValue <= 5 ? ratingValue : null;
  if (rating === null) fields.rating = "A whole number from 1 to 5";

  const text = typeof input.text === "string" ? input.text.trim() : "";
  if (text.length < 10 || text.length > 500) {
    fields.text = "Between 10 and 500 characters";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  if (rating === null) {
    return { ok: false, fields: { rating: "A whole number from 1 to 5" } };
  }
  return { ok: true, data: { author, rating, text } };
}
