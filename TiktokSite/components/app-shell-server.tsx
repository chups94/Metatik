import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import AppShell from "./app-shell";

export default async function AppShellServer({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  let tiktokConnected = false;
  let tiktokDisplayName: string | null = null;
  let tiktokAvatarUrl: string | null = null;

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: { tiktokAccount: true },
    });
    tiktokConnected = Boolean(user?.tiktokAccount);
    tiktokDisplayName = user?.tiktokAccount?.displayName ?? null;
    tiktokAvatarUrl = user?.tiktokAccount?.avatarUrl ?? null;
  }

  return (
    <AppShell
      isSignedIn={Boolean(userId)}
      tiktokConnected={tiktokConnected}
      tiktokDisplayName={tiktokDisplayName}
      tiktokAvatarUrl={tiktokAvatarUrl}
    >
      {children}
    </AppShell>
  );
}
