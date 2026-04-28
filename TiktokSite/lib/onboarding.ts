import { prisma } from "@/lib/prisma";
import { nextMonthStart } from "@/lib/plans";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

type EnsureUserInput = {
  clerkUserId: string;
  email: string;
};

export async function ensureUserWithZernioProfile(input: EnsureUserInput) {
  const existing = await prisma.user.findUnique({
    where: { clerkUserId: input.clerkUserId },
  });

  if (existing) {
    return existing;
  }

  const user = await prisma.user.create({
    data: {
      clerkUserId: input.clerkUserId,
      email: input.email,
    },
  });

  await db.subscription.create({
    data: {
      userId: user.id,
      plan: "free",
      videosUsedThisMonth: 0,
      quotaResetAt: nextMonthStart(),
      bonusVideos: 0,
    },
  });

  return user;
}
