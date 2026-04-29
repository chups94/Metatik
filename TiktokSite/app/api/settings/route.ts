import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { tiktokAccount: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const subscription = await db.subscription.findUnique({ where: { userId: user.id } });
  const clerkUser = await currentUser();

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    },
    subscription: subscription
      ? {
          plan: subscription.plan,
          videosUsedThisMonth: subscription.videosUsedThisMonth,
          bonusVideos: subscription.bonusVideos,
          quotaResetAt: subscription.quotaResetAt,
          stripeSubscriptionId: subscription.stripeSubscriptionId ?? null,
          stripeCurrentPeriodEnd: subscription.stripeCurrentPeriodEnd ?? null,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd ?? false,
        }
      : {
          plan: "free",
          videosUsedThisMonth: 0,
          bonusVideos: 0,
          quotaResetAt: null,
          stripeSubscriptionId: null,
          stripeCurrentPeriodEnd: null,
          cancelAtPeriodEnd: false,
        },
    tiktokAccount: user.tiktokAccount
      ? {
          displayName: user.tiktokAccount.displayName,
          avatarUrl: user.tiktokAccount.avatarUrl,
        }
      : null,
    clerkEmail: clerkUser?.primaryEmailAddress?.emailAddress ?? user.email,
  });
}
