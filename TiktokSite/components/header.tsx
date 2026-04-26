"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { Film, HelpCircle, User } from "lucide-react";

type HeaderProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
  onOpenOnboarding?: () => void;
};

export default function Header({
  tiktokConnected,
  tiktokDisplayName,
  tiktokAvatarUrl,
  onOpenOnboarding,
}: HeaderProps) {
  const [unlinking, setUnlinking] = useState(false);
  const [unlinkError, setUnlinkError] = useState<string | null>(null);

  async function handleUnlink() {
    setUnlinking(true);
    setUnlinkError(null);
    try {
      const res = await fetch("/api/tiktok/unlink", { method: "DELETE" });
      if (!res.ok) throw new Error();
      window.location.reload();
    } catch {
      setUnlinkError("Erreur, réessaie.");
      setUnlinking(false);
    }
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-border/40 bg-black/80 px-6 py-3 backdrop-blur-md">
      {/* Logo */}
      <div className="flex items-center">
        <span className="font-display text-lg font-extrabold tracking-tight">
          <span className="text-white">Meta</span>
          <span className="text-accent">Tik</span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <SignedOut>
          <SignInButton mode="redirect">
            <button className="rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-white/10">
              Se connecter
            </button>
          </SignInButton>
          <SignUpButton mode="redirect">
            <button className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:opacity-90">
              Commencer
            </button>
          </SignUpButton>
        </SignedOut>

        <SignedIn>
          <div className="flex items-center gap-2">
            {/* "Comment ça marche ?" — visible only when signed in */}
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-ink-muted transition-all duration-200 hover:border-border/60 hover:text-ink-primary"
            >
              <Film className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mes vidéos</span>
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-ink-muted transition-all duration-200 hover:border-border/60 hover:text-ink-primary"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mon profil IA</span>
            </Link>

            {onOpenOnboarding && (
              <button
                onClick={onOpenOnboarding}
                className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-ink-muted transition-all duration-200 hover:border-border/60 hover:text-ink-primary"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Comment ça marche ?</span>
              </button>
            )}

            {!tiktokConnected ? (
              <Link
                href="/api/tiktok/auth"
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:opacity-90"
              >
                🎵 Lier TikTok
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-brand-teal/30 bg-brand-teal/10 px-3 py-2">
                  {tiktokAvatarUrl && (
                    <img
                      src={tiktokAvatarUrl}
                      alt="TikTok"
                      className="h-5 w-5 rounded-full"
                    />
                  )}
                  <span className="text-xs font-semibold text-brand-teal">
                    ✓ {tiktokDisplayName || "TikTok lié"}
                  </span>
                </div>
                <button
                  onClick={handleUnlink}
                  disabled={unlinking}
                  className="text-xs text-ink-faint transition-colors hover:text-red-400 disabled:opacity-40"
                >
                  {unlinking ? "…" : "Délier"}
                </button>
                {unlinkError && (
                  <span className="text-xs text-red-400">{unlinkError}</span>
                )}
              </div>
            )}

            <UserButton />
          </div>
        </SignedIn>
      </div>
    </header>
  );
}