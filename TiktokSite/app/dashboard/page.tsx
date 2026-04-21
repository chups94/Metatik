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
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="rounded-3xl border border-border bg-surface p-8 text-center max-w-md w-full">
          <span className="text-4xl">📭</span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink-primary">Aucun email trouvé</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Mets à jour ton profil Clerk pour continuer.
          </p>
        </div>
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
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="rounded-3xl border border-border bg-surface p-8 text-center max-w-md w-full">
          <span className="text-4xl">⚠️</span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink-primary">Compte introuvable</h1>
          <p className="mt-2 text-sm text-red-400">Could not load your account.</p>
        </div>
      </main>
    );
  }

  const isConnected = Boolean(user.tiktokAccount);

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-24">
      {/* Header card */}
      <div className="mb-6 rounded-3xl border border-border bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-light">
          Creator Dashboard
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink-primary">
          Bienvenue 👋
        </h1>
        <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
      </div>

      {!isConnected ? (
        /* Not connected */
        <div className="rounded-3xl border border-brand-pink/30 bg-brand-pink/5 p-8 text-center">
          <span className="text-5xl">🎵</span>
          <h2 className="mt-4 font-display text-2xl font-bold text-ink-primary">
            Connecte ton TikTok
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Lie ton compte TikTok pour débloquer la génération et la publication automatique de vidéos IA.
          </p>
          <Link
            href="/api/tiktok/auth"
            className="btn-shadow-pink mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-pink px-6 py-3 text-sm font-bold text-white hover:-translate-y-0.5 transition-all duration-200"
          >
            🎵 Connecter TikTok
          </Link>
        </div>
      ) : (
        /* Connected */
        <div className="rounded-3xl border border-border bg-surface p-6">
          {/* TikTok account badge */}
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-brand-teal/25 bg-brand-teal/10 px-4 py-3">
            {user.tiktokAccount?.avatarUrl && (
              <img
                src={user.tiktokAccount.avatarUrl}
                alt="TikTok avatar"
                className="h-9 w-9 rounded-full border-2 border-brand-teal/30"
              />
            )}
            <div>
              <p className="text-sm font-bold text-ink-primary">
                {user.tiktokAccount?.displayName || "TikTok Connected"}
              </p>
              <p className="text-xs text-brand-teal">✓ Compte lié</p>
            </div>
          </div>

          <h2 className="font-display text-xl font-bold text-ink-primary">
            🚀 Génère ta prochaine vidéo virale
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Décris ton concept, on génère et on poste sur ton TikTok.
          </p>
          <div className="mt-5">
            <VideoPromptForm />
          </div>
        </div>
      )}
    </main>
  );
}