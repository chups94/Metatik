import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { ensureUserWithZernioProfile } from "@/lib/onboarding";
import { currentUser } from "@clerk/nextjs/server";
import LandingPage from "../components/landing-page";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tiktok?: string }>;
}) {
  const { userId } = await auth();
  const { tiktok } = await searchParams;

  let tiktokConnected = false;

  if (userId) {
    const clerkUser = await currentUser();
    const email = clerkUser?.primaryEmailAddress?.emailAddress;

    if (email) {
      await ensureUserWithZernioProfile({ clerkUserId: userId, email });
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: { tiktokAccount: true },
    });

    tiktokConnected = Boolean(user?.tiktokAccount);
  }

  return (
    <LandingPage
      tiktokConnected={tiktokConnected}
      isSignedIn={Boolean(userId)}
      tiktokStatus={tiktok ?? null}
    />
  );
}
