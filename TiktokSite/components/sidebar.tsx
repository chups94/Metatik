"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Home, Film, CalendarClock, User, ChevronUp, CreditCard, Settings, HelpCircle } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useLang } from "./language-provider";

type SidebarProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
};

const navItems = [
  { href: "/", key: "home", icon: Home, exact: true, proOnly: false },
  { href: "/dashboard", key: "videos", icon: Film, exact: true, proOnly: false },
  { href: "/dashboard/schedules", key: "schedules", icon: CalendarClock, exact: false, proOnly: true },
  { href: "/profile", key: "profiles", icon: User, exact: false, proOnly: true },
  { href: "/dashboard/settings", key: "settings", icon: Settings, exact: false, proOnly: false },
  { href: "/#pricing", key: "pricing", icon: CreditCard, exact: true, proOnly: false },
  { href: "/dashboard/help", key: "help", icon: HelpCircle, exact: false, proOnly: false },
] as const;

const T = {
  fr: {
    nav: {
      home: "Accueil",
      videos: "Mes vidéos",
      schedules: "Planifications",
      profiles: "Mes profils IA",
      settings: "Paramètres",
      pricing: "Tarifs",
      help: "Besoin d'aide ?",
    },
    unlinkError: "Erreur, réessaie.",
    locked: "Fonctionnalité réservée aux plans Pro et Business. Mettez à niveau votre forfait.",
    goPro: "Passe en",
    goProSub: "Plus de vidéos, plus de vues.",
    discover: "Découvrir →",
    linkTiktok: "🎵 Lier TikTok",
    tiktokLinked: "TikTok lié",
    unlinking: "Déliaison…",
    unlink: "🔗 Délier ce compte TikTok",
  },
  en: {
    nav: {
      home: "Home",
      videos: "My videos",
      schedules: "Schedules",
      profiles: "My AI profiles",
      settings: "Settings",
      pricing: "Pricing",
      help: "Need help?",
    },
    unlinkError: "Something went wrong, try again.",
    locked: "Available on the Pro and Business plans. Upgrade your plan to use it.",
    goPro: "Go",
    goProSub: "More videos, more views.",
    discover: "Learn more →",
    linkTiktok: "🎵 Link TikTok",
    tiktokLinked: "TikTok linked",
    unlinking: "Unlinking…",
    unlink: "🔗 Unlink this TikTok account",
  },
};

export default function Sidebar({ tiktokConnected, tiktokDisplayName, tiktokAvatarUrl }: SidebarProps) {
  const pathname = usePathname();
  const t = T[useLang().lang];
  const { plan, loading: planLoading } = useSubscription();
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
      setUnlinkError(t.unlinkError);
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
          const locked = item.proOnly && !planLoading && plan === "free";
          const href = locked ? "/dashboard/settings" : item.href;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "border-l-2 border-accent bg-accent/10 pl-[10px] text-accent"
                  : "text-ink-muted hover:bg-white/5 hover:text-ink-primary"
              }`}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1">{t.nav[item.key]}</span>
              {locked && (
                <div className="group/lock relative ml-auto flex-shrink-0">
                  <span className="text-xs opacity-50">🔒</span>
                  <div className="pointer-events-none absolute bottom-full right-0 z-50 mb-1 w-52 opacity-0 invisible transition-all duration-150 group-hover/lock:opacity-100 group-hover/lock:visible">
                    <div
                      className="rounded-lg border px-3 py-2 text-xs text-white shadow-xl"
                      style={{ background: "#1a1a1a", borderColor: "rgba(255,0,80,0.3)" }}
                    >
                      {t.locked}
                    </div>
                  </div>
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* PRO block — free plan only */}
      {!planLoading && plan === "free" && (
        <>
          <div className="mx-3 border-t border-[#1e1e1e]" />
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
                {t.goPro} <span className="text-accent">PRO</span>
              </p>
              <p className="mt-0.5 text-center text-xs text-ink-muted">
                {t.goProSub}
              </p>
              <Link href="/#pricing" className="btn-glow mt-3 block w-full rounded-xl bg-accent px-3 py-2 text-center text-xs font-bold text-white transition-opacity hover:opacity-90">
                {t.discover}
              </Link>
            </div>
          </div>
        </>
      )}

      {/* TikTok + UserButton */}
      <div className="space-y-2 border-t border-[#1e1e1e] p-3">
        {!tiktokConnected ? (
          <Link
            href="/api/tiktok/auth"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-accent/20 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20"
          >
            {t.linkTiktok}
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
                ✓ {tiktokDisplayName || t.tiktokLinked}
              </span>
              <ChevronUp
                className={`h-3 w-3 flex-shrink-0 text-brand-teal transition-transform ${dropdownOpen ? "" : "rotate-180"}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-2 rounded-2xl border border-[#1e1e1e] bg-[#141414] p-3 shadow-xl">
                <p className="mb-2 truncate text-xs text-ink-faint">
                  {tiktokDisplayName || t.tiktokLinked}
                </p>
                <button
                  onClick={handleUnlink}
                  disabled={unlinking}
                  className="w-full rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                >
                  {unlinking ? t.unlinking : t.unlink}
                </button>
                {unlinkError && (
                  <p className="mt-2 text-center text-xs text-red-400">{unlinkError}</p>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </aside>
  );
}
