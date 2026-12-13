import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

// No login yet: every request acts as the demo user created by the seed.
// When login arrives, only this function changes: it will read the session instead.
export const DEMO_USERNAME = "demo";

export const getCurrentUserId = cache(async (): Promise<number> => {
  const user = await prisma.user.findUnique({
    where: { username: DEMO_USERNAME },
    select: { id: true },
  });
  if (!user) throw new Error(`No user "${DEMO_USERNAME}": run npm run reset-data`);
  return user.id;
});
