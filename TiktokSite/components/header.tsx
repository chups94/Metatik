"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";

type HeaderProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
};

export default function Header({ tiktokConnected, tiktokDisplayName, tiktokAvatarUrl }: HeaderProps) {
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
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">🎬</span>
        <span className="font-display text-base font-800 text-ink-primary tracking-tight">MetaTik</span>
      </div>

      <div className="flex items-center gap-2">
        <SignedOut>
          <SignInButton mode="redirect">
            <button className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink-muted hover:text-ink-primary hover:bg-surface-2 transition-all duration-200">
              Sign in
            </button>
          </SignInButton>
          <SignUpButton mode="redirect">
            <button className="btn-shadow rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200">
              Sign up free
            </button>
          </SignUpButton>
        </SignedOut>

        <SignedIn>
          <div className="flex items-center gap-2">
            {!tiktokConnected ? (
              <Link
                href="/api/tiktok/auth"
                className="btn-shadow-pink rounded-xl bg-brand-pink px-4 py-2 text-xs font-semibold text-white hover:-translate-y-0.5 transition-all duration-200"
              >
                🎵 Lier TikTok
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-brand-teal/30 bg-brand-teal/10 px-3 py-2">
                  {tiktokAvatarUrl && (
                    <img src={tiktokAvatarUrl} alt="TikTok" className="h-5 w-5 rounded-full" />
                  )}
                  <span className="text-xs font-semibold text-brand-teal">
                    ✓ {tiktokDisplayName || "TikTok lié"}
                  </span>
                </div>
                <button
                  onClick={handleUnlink}
                  disabled={unlinking}
                  className="text-xs text-ink-faint hover:text-red-400 transition-colors disabled:opacity-40"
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