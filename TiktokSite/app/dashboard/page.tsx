import Link from "next/link";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ensureUserWithZernioProfile } from "@/lib/onboarding";
import { prisma } from "@/lib/prisma";
import { VideoPromptForm } from "./video-prompt-form";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return (
      <main className="mx-auto min-h-screen max-w-3xl px-6 py-20">
        <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-4 text-white/70">
          Your account has no primary email yet. Please update your Clerk profile.
        </p>
      </main>
    );
  }

  await ensureUserWithZernioProfile({
    clerkUserId: userId,
    email,
  });

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { tiktokAccount: true },
  });

  if (!user) {
    return (
      <main className="mx-auto min-h-screen max-w-3xl px-6 py-20">
        <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-4 text-red-300">Could not load your account.</p>
      </main>
    );
  }

  const isConnected = Boolean(user.tiktokAccount);

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-16">
      <div className="rounded-2xl border border-white/10 bg-black/35 p-6 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.16em] text-neon-cyan">Creator Dashboard</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Welcome back</h1>
        <p className="mt-2 text-sm text-white/70">Signed in as {user.email}</p>

        {!isConnected ? (
          <div className="mt-8 rounded-xl border border-neon-pink/40 bg-neon-pink/10 p-5">
            <h2 className="font-display text-xl text-white">Connect TikTok</h2>
            <p className="mt-2 text-sm text-white/70">
              Connect your TikTok account to unlock AI video generation and auto-posting.
            </p>
            <Link
              href="/api/tiktok/auth"
              className="mt-5 inline-flex rounded-lg border border-neon-cyan/45 bg-neon-cyan/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-neon-cyan"
            >
              Connect TikTok
            </Link>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-neon-green/35 bg-neon-green/10 p-5">
            <div className="flex items-center gap-3 mb-4">
              {user.tiktokAccount?.avatarUrl && (
                <img
                  src={user.tiktokAccount.avatarUrl}
                  alt="TikTok avatar"
                  className="w-10 h-10 rounded-full"
                />
              )}
              <div>
                <p className="text-sm font-semibold text-white">
                  {user.tiktokAccount?.displayName || "TikTok Connected"}
                </p>
                <p className="text-xs text-neon-green">✓ Account linked</p>
              </div>
            </div>
            <h2 className="font-display text-xl text-white">Generate Your Next Viral Video</h2>
            <p className="mt-2 text-sm text-white/70">
              Prompt your concept below and we&apos;ll generate + auto-post to your TikTok.
            </p>
            <div className="mt-4">
              <VideoPromptForm />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
