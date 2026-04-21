import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { ensureUserWithZernioProfile } from "@/lib/onboarding";
import { currentUser } from "@clerk/nextjs/server";
import LandingPage from "../components/landing-page";

export default async function Page() {
  const { userId } = await auth();

  let tiktokConnected = false;
  let tiktokDisplayName: string | null = null;
  let tiktokAvatarUrl: string | null = null;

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
  }

  return (
    <LandingPage
      tiktokConnected={tiktokConnected}
      tiktokDisplayName={tiktokDisplayName}
      tiktokAvatarUrl={tiktokAvatarUrl}
      isSignedIn={Boolean(userId)}
    />
  );
}