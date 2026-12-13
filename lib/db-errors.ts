import "server-only";
import { Prisma } from "@/generated/prisma/client";

// P2025: no row matches the where clause. P2003: a foreign key points to no row.
// P2002: a unique value already exists (an exercise name or slug).
export function hasCode(err: unknown, code: "P2025" | "P2003" | "P2002"): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}
