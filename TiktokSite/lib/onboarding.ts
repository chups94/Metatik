import { prisma } from "@/lib/prisma";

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

  return prisma.user.create({
    data: {
      clerkUserId: input.clerkUserId,
      email: input.email,
    },
  });
}
