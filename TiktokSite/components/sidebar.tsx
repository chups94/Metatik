"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Home, Film, CalendarClock, User, ChevronUp, CreditCard } from "lucide-react";
import { UserButton } from "@clerk/nextjs";

type SidebarProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
};

const navItems = [
  { href: "/", label: "Accueil", icon: Home, exact: true },
  { href: "/dashboard", label: "Mes vidéos", icon: Film, exact: true },
  { href: "/dashboard/schedules", label: "Planifications", icon: CalendarClock, exact: false },
  { href: "/profile", label: "Mon profil IA", icon: User, exact: false },
  { href: "/#pricing", label: "Tarifs", icon: CreditCard, exact: true },
];

export default function Sidebar({ tiktokConnected, tiktokDisplayName, tiktokAvatarUrl }: SidebarProps) {
  const pathname = usePathname();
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

  function isActive({ href, exact }: { href: string; exact: boolean }) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-60 flex-col border-r border-[#1e1e1e] bg-[#0f0f0f]">
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b border-[#1e1e1e] px-4 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/robot-icon.png"
            alt="MetaTik"
            width={36}
            height={36}
            className="rounded-xl"
          />
          <span className="font-display text-lg font-extrabold tracking-tight">
            <span className="text-white">Meta</span>
            <span className="text-accent">Tik</span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "border-l-2 border-accent bg-accent/10 pl-[10px] text-accent"
                  : "text-ink-muted hover:bg-white/5 hover:text-ink-primary"
              }`}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Separator */}
      <div className="mx-3 border-t border-[#1e1e1e]" />

      {/* PRO block */}
      <div className="p-3">
        <div className="rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/10 to-accent/5 p-4">
          <Image
            src="/images/robot-rocket.png"
            alt="Pro"
            width={56}
            height={56}
            className="mx-auto mb-2 animate-float"
          />
          <p className="text-center text-sm font-bold text-ink-primary">
            Passe en <span className="text-accent">PRO</span>
          </p>
          <p className="mt-0.5 text-center text-xs text-ink-muted">
            Plus de vidéos, plus de vues.
          </p>
          <button className="btn-glow mt-3 w-full rounded-xl bg-accent px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90">
            Découvrir →
          </button>
        </div>
      </div>

      {/* TikTok + UserButton */}
      <div className="space-y-2 border-t border-[#1e1e1e] p-3">
        {!tiktokConnected ? (
          <Link
            href="/api/tiktok/auth"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-accent/20 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20"
          >
            🎵 Lier TikTok
          </Link>
        ) : (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => {
                setDropdownOpen((v) => !v);
                setUnlinkError(null);
              }}
              className="flex w-full items-center gap-2 rounded-xl border border-brand-teal/20 bg-brand-teal/10 px-3 py-2 transition-colors hover:bg-brand-teal/20"
            >
              {tiktokAvatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tiktokAvatarUrl}
                  alt="TikTok"
                  className="h-5 w-5 flex-shrink-0 rounded-full"
                />
              )}
              <span className="flex-1 truncate text-left text-xs font-semibold text-brand-teal">
                ✓ {tiktokDisplayName || "TikTok lié"}
              </span>
              <ChevronUp
                className={`h-3 w-3 flex-shrink-0 text-brand-teal transition-transform ${dropdownOpen ? "" : "rotate-180"}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-2 rounded-2xl border border-[#1e1e1e] bg-[#141414] p-3 shadow-xl">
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

        <div className="flex items-center px-1">
          <UserButton />
        </div>
      </div>
    </aside>
  );
}
