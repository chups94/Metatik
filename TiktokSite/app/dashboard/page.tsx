import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import VideoList from "./video-list";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { error } = await searchParams;
  const showAlreadyLinkedError = error === "tiktok_already_linked";

  return (
    <main className="min-h-screen bg-base px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-xs text-ink-muted transition-colors hover:text-ink-primary">
            ← Retour
          </Link>
          <h1 className="font-display text-2xl font-bold text-ink-primary">Mes vidéos</h1>
          <div className="w-16" />
        </div>

        {showAlreadyLinkedError && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-brand-pink/40 bg-brand-pink/10 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-brand-pink">
                ⚠️ Compte TikTok déjà utilisé
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Ce compte TikTok est déjà lié à un autre compte MetaTik. Connecte-toi avec le bon
                compte ou utilise un autre compte TikTok.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="flex-shrink-0 text-xs text-ink-faint transition-colors hover:text-ink-primary"
              aria-label="Fermer"
            >
              ×
            </Link>
          </div>
        )}

        <VideoList />
      </div>
    </main>
  );
}
