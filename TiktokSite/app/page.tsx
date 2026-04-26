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
  let tiktokDisplayName: string | null = null;
  let tiktokAvatarUrl: string | null = null;
  let creativeProfile: { style: string | null; tone: string | null; language: string } | null = null;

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
    tiktokDisplayName = user?.tiktokAccount?.displayName ?? null;
    tiktokAvatarUrl = user?.tiktokAccount?.avatarUrl ?? null;

    if (user) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const profile = await (prisma as any).creativeProfile.findUnique({ where: { userId: user.id } });
      if (profile) creativeProfile = { style: profile.style, tone: profile.tone, language: profile.language };
    }
  }

  return (
    <LandingPage
      tiktokConnected={tiktokConnected}
      tiktokDisplayName={tiktokDisplayName}
      tiktokAvatarUrl={tiktokAvatarUrl}
      isSignedIn={Boolean(userId)}
      tiktokStatus={tiktok ?? null}
      creativeProfile={creativeProfile}
    />
  );
}