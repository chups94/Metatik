"use client";

import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CalendarClock, Film, HelpCircle, User } from "lucide-react";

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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setUnlinkError(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
      <Link href="/" className="flex items-center">
        <span className="font-display text-lg font-extrabold tracking-tight">
          <span className="text-white">Meta</span>
          <span className="text-accent">Tik</span>
        </span>
      </Link>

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
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-ink-muted transition-all duration-200 hover:border-border/60 hover:text-ink-primary"
            >
              <Film className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mes vidéos</span>
            </Link>

            <Link
              href="/dashboard/schedules"
              className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-ink-muted transition-all duration-200 hover:border-border/60 hover:text-ink-primary"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Planifications</span>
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
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => { setDropdownOpen((v) => !v); setUnlinkError(null); }}
                  className="flex items-center gap-2 rounded-xl border border-brand-teal/30 bg-brand-teal/10 px-3 py-2 transition-colors hover:bg-brand-teal/20"
                >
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
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-border bg-surface p-3 shadow-lg backdrop-blur-sm">
                    <p className="mb-2 truncate text-xs text-ink-faint">
                      {tiktokDisplayName || "TikTok lié"}
                    </p>
                    <button
                      onClick={handleUnlink}
                      disabled={unlinking}
                      className="w-full rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                    >
                      {unlinking ? "Déliaison…" : "🔗 Délier ce compte TikTok"}
                    </button>
                    {unlinkError && (
                      <p className="mt-2 text-center text-xs text-red-400">{unlinkError}</p>
                    )}
                  </div>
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
