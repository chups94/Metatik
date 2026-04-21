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
      if (!res.ok) throw new Error("Erreur lors de la suppression.");
      window.location.reload();
    } catch {
      setUnlinkError("Erreur, réessaie.");
      setUnlinking(false);
    }
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-sm">
      <p className="font-display text-sm font-bold tracking-widest text-neon-cyan uppercase">MetaTik</p>

      <div className="flex items-center gap-3">
        <SignedOut>
          <SignInButton mode="redirect">
            <button className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/10 transition">
              Sign in
            </button>
          </SignInButton>
          <SignUpButton mode="redirect">
            <button className="rounded-lg border border-neon-cyan/45 bg-neon-cyan/15 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-neon-cyan hover:bg-neon-cyan/25 transition">
              Sign up
            </button>
          </SignUpButton>
        </SignedOut>

        <SignedIn>
          <div className="flex items-center gap-3">
            {!tiktokConnected ? (
              <Link
                href="/api/tiktok/auth"
                className="rounded-lg border border-neon-pink/45 bg-neon-pink/15 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-neon-pink hover:bg-neon-pink/25 transition"
              >
                Lier TikTok
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-lg border border-neon-green/35 bg-neon-green/10 px-3 py-2">
                  {tiktokAvatarUrl && (
                    <img src={tiktokAvatarUrl} alt="TikTok" className="h-5 w-5 rounded-full" />
                  )}
                  <span className="text-xs font-semibold text-neon-green">
                    ✓ {tiktokDisplayName || "TikTok lié"}
                  </span>
                </div>
                <button
                  onClick={handleUnlink}
                  disabled={unlinking}
                  className="text-xs text-white/40 hover:text-red-400 transition disabled:opacity-40"
                >
                  {unlinking ? "…" : "Délier"}
                </button>
                {unlinkError && (
                  <span className="text-xs text-red-400">{unlinkError}</span>
                )}
              </div>
            )}
            <UserButton afterSignOutUrl="/" />
          </div>
        </SignedIn>
      </div>
    </header>
  );
}