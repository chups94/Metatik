"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PLAN_LIMITS, PlanType } from "@/lib/plans";
import { useLang } from "@/components/language-provider";

const T = {
  fr: {
    loadError: "Erreur de chargement",
    unlinkError: "Erreur lors de la déliaison TikTok.",
    deleteVideosError: "Erreur lors de la suppression des vidéos.",
    deleteAccountError: "Erreur lors de la suppression du compte.",
    loading: "Chargement…",
    dateLocale: "fr-FR",
    portalError: "Impossible d'ouvrir le portail.",
    networkError: "Erreur réseau.",
    title: "⚙️ Paramètres",
    upgradeBanner: "🔒 Cette fonctionnalité est réservée aux plans Pro et Business. Découvrez nos offres ci-dessous.",
    seePricing: "Voir les tarifs →",
    myPlan: "📋 Mon plan",
    usage: (used: number, total: number) => `${used} / ${total} vidéos utilisées ce mois`,
    manage: "Gérer mon abonnement →",
    changePlan: "Changer de plan →",
    bonus: (n: number) => `🎁 ${n} vidéo${n > 1 ? "s" : ""} bonus restante${n > 1 ? "s" : ""}`,
    reset: (d: string) => `🔄 Reset le ${d}`,
    renewal: (d: string) => `📅 Renouvellement le ${d}`,
    cancelA: "⚠️ Votre abonnement sera annulé le ",
    cancelB: ". Vous conservez l'accès jusqu'à cette date.",
    personalData: "👤 Données personnelles",
    email: "Email",
    memberSince: "Membre depuis",
    tiktokAccount: "🎵 Compte TikTok",
    connected: "✅ Connecté : ",
    tiktokLinked: "TikTok lié",
    unlinking: "Déliaison…",
    unlink: "Délier le compte",
    noTiktok: "❌ Aucun compte TikTok lié",
    linkTiktok: "Lier mon TikTok",
    danger: "🔒 Zone dangereuse",
    deleteVideos: "Supprimer toutes mes vidéos",
    deleteVideosWarn: "Toutes tes vidéos seront supprimées définitivement. Cette action est irréversible.",
    deleting: "Suppression…",
    confirm: "Confirmer",
    cancel: "Annuler",
    deleteAccount: "Supprimer mon compte",
    deleteAccountWarn: "Ton compte MetaTik et toutes tes données (vidéos, planifications, profil IA) seront supprimés définitivement.",
    deleteForever: "Supprimer définitivement",
  },
  en: {
    loadError: "Failed to load",
    unlinkError: "Error while unlinking TikTok.",
    deleteVideosError: "Error while deleting your videos.",
    deleteAccountError: "Error while deleting your account.",
    loading: "Loading…",
    dateLocale: "en-GB",
    portalError: "Couldn't open the billing portal.",
    networkError: "Network error.",
    title: "⚙️ Settings",
    upgradeBanner: "🔒 This feature is available on the Pro and Business plans only. See our plans below.",
    seePricing: "See pricing →",
    myPlan: "📋 My plan",
    usage: (used: number, total: number) => `${used} / ${total} videos used this month`,
    manage: "Manage my subscription →",
    changePlan: "Change plan →",
    bonus: (n: number) => `🎁 ${n} bonus video${n > 1 ? "s" : ""} left`,
    reset: (d: string) => `🔄 Resets on ${d}`,
    renewal: (d: string) => `📅 Renews on ${d}`,
    cancelA: "⚠️ Your subscription will be cancelled on ",
    cancelB: ". You keep access until then.",
    personalData: "👤 Personal data",
    email: "Email",
    memberSince: "Member since",
    tiktokAccount: "🎵 TikTok account",
    connected: "✅ Connected: ",
    tiktokLinked: "TikTok linked",
    unlinking: "Unlinking…",
    unlink: "Unlink account",
    noTiktok: "❌ No TikTok account linked",
    linkTiktok: "Link my TikTok",
    danger: "🔒 Danger zone",
    deleteVideos: "Delete all my videos",
    deleteVideosWarn: "All your videos will be permanently deleted. This cannot be undone.",
    deleting: "Deleting…",
    confirm: "Confirm",
    cancel: "Cancel",
    deleteAccount: "Delete my account",
    deleteAccountWarn: "Your MetaTik account and all your data (videos, schedules, AI profile) will be permanently deleted.",
    deleteForever: "Delete permanently",
  },
};

type SettingsData = {
  user: { id: string; email: string; createdAt: string };
  subscription: {
    plan: string;
    videosUsedThisMonth: number;
    bonusVideos: number;
    quotaResetAt: string | null;
    stripeCurrentPeriodEnd?: string | null;
    cancelAtPeriodEnd?: boolean;
    stripeSubscriptionId?: string | null;
  };
  tiktokAccount: { displayName: string | null; avatarUrl: string | null } | null;
  clerkEmail: string;
};

const PLAN_META: Record<string, { label: string; badge: string }> = {
  free:     { label: "Free",     badge: ""  },
  pro:      { label: "Pro",      badge: "⭐" },
  business: { label: "Business", badge: "🏆" },
};

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmVideos, setConfirmVideos] = useState(false);
  const [confirmAccount, setConfirmAccount] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(false);
  const t = T[useLang().lang];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setShowUpgradeBanner(params.get("upgrade") === "true");
  }, []);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError(t.loadError))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function unlinkTikTok() {
    setActionLoading("tiktok");
    setError(null);
    try {
      const res = await fetch("/api/tiktok/unlink", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setData((d) => (d ? { ...d, tiktokAccount: null } : d));
    } catch {
      setError(t.unlinkError);
    } finally {
      setActionLoading(null);
    }
  }

  async function deleteVideos() {
    setActionLoading("videos");
    setError(null);
    try {
      const res = await fetch("/api/settings/videos", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setConfirmVideos(false);
    } catch {
      setError(t.deleteVideosError);
    } finally {
      setActionLoading(null);
    }
  }

  async function deleteAccount() {
    setActionLoading("account");
    try {
      await fetch("/api/settings/account", { method: "DELETE" });
      window.location.href = "/";
    } catch {
      setError(t.deleteAccountError);
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen px-8 pb-16 pt-8">
        <div className="mx-auto max-w-2xl flex items-center justify-center py-24 text-sm text-ink-faint">
          {t.loading}
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen px-8 pb-16 pt-8">
        <div className="mx-auto max-w-2xl">
          <p className="text-center text-sm text-red-400">{error ?? t.loadError}</p>
        </div>
      </main>
    );
  }

  const plan = (data.subscription.plan in PLAN_LIMITS
    ? data.subscription.plan
    : "free") as PlanType;
  const limits = PLAN_LIMITS[plan];
  const used = data.subscription.videosUsedThisMonth;
  const total = limits.videosPerMonth;
  const pct = Math.min(100, total > 0 ? Math.round((used / total) * 100) : 0);
  const barColor =
    pct >= 80 ? "bg-red-500" : pct >= 50 ? "bg-amber-500" : "bg-brand-teal";
  const planMeta = PLAN_META[plan] ?? { label: plan, badge: "" };
  const resetDate = data.subscription.quotaResetAt
    ? new Date(data.subscription.quotaResetAt).toLocaleDateString(t.dateLocale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";
  const periodEndDate = data.subscription.stripeCurrentPeriodEnd
    ? new Date(data.subscription.stripeCurrentPeriodEnd).toLocaleDateString(t.dateLocale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const hasStripeSubscription = Boolean(data.subscription.stripeSubscriptionId);
  const cancelAtPeriodEnd = data.subscription.cancelAtPeriodEnd ?? false;

  async function openPortal() {
    setActionLoading("portal");
    setError(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const d = await res.json();
      if (d.url) window.location.href = d.url;
      else setError(d.error ?? t.portalError);
    } catch {
      setError(t.networkError);
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <main className="min-h-screen px-8 pb-16 pt-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="font-display text-3xl font-extrabold text-ink-primary">{t.title}</h1>

        {showUpgradeBanner && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span>{t.upgradeBanner}</span>
            <Link href="/#pricing" className="whitespace-nowrap font-semibold text-accent underline-offset-2 hover:underline">
              {t.seePricing}
            </Link>
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
            {error}
          </p>
        )}

        {/* ── Plan ── */}
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-faint">{t.myPlan}</h2>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xl font-extrabold text-ink-primary">
                {planMeta.badge && <span className="mr-1.5">{planMeta.badge}</span>}
                {planMeta.label}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {t.usage(used, total)}
              </p>
            </div>
            <div className="flex flex-shrink-0 flex-wrap gap-2">
              {hasStripeSubscription ? (
                <button
                  onClick={openPortal}
                  disabled={actionLoading === "portal"}
                  className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20 disabled:opacity-50"
                >
                  {actionLoading === "portal" ? t.loading : t.manage}
                </button>
              ) : (
                <Link
                  href="/#pricing"
                  className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20"
                >
                  {t.changePlan}
                </Link>
              )}
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${barColor}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-ink-muted">
            {data.subscription.bonusVideos > 0 && (
              <span>{t.bonus(data.subscription.bonusVideos)}</span>
            )}
            <span>{t.reset(resetDate)}</span>
            {periodEndDate && !cancelAtPeriodEnd && (
              <span>{t.renewal(periodEndDate)}</span>
            )}
          </div>

          {cancelAtPeriodEnd && periodEndDate && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-300">
              {t.cancelA}<strong>{periodEndDate}</strong>{t.cancelB}
            </div>
          )}
        </div>

        {/* ── User data ── */}
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-faint">{t.personalData}</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">{t.email}</span>
              <span className="text-ink-primary">{data.clerkEmail}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">{t.memberSince}</span>
              <span className="text-ink-primary">
                {new Date(data.user.createdAt).toLocaleDateString(t.dateLocale, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* ── TikTok ── */}
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-faint">{t.tiktokAccount}</h2>
          {data.tiktokAccount ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-brand-teal">
                {t.connected}{data.tiktokAccount.displayName ?? t.tiktokLinked}
              </p>
              <button
                onClick={unlinkTikTok}
                disabled={actionLoading === "tiktok"}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
              >
                {actionLoading === "tiktok" ? t.unlinking : t.unlink}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-muted">{t.noTiktok}</p>
              <Link
                href="/api/tiktok/auth"
                className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20"
              >
                {t.linkTiktok}
              </Link>
            </div>
          )}
        </div>

        {/* ── Danger zone ── */}
        <div className="rounded-2xl border border-red-500/20 bg-surface p-6 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-red-400">{t.danger}</h2>

          {!confirmVideos ? (
            <button
              onClick={() => setConfirmVideos(true)}
              className="w-full rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
            >
              {t.deleteVideos}
            </button>
          ) : (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 space-y-3">
              <p className="text-sm text-red-300">
                {t.deleteVideosWarn}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={deleteVideos}
                  disabled={actionLoading === "videos"}
                  className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {actionLoading === "videos" ? t.deleting : t.confirm}
                </button>
                <button
                  onClick={() => setConfirmVideos(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm text-ink-muted transition-colors hover:text-ink-primary"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}

          {!confirmAccount ? (
            <button
              onClick={() => setConfirmAccount(true)}
              className="w-full rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-400 transition-colors hover:bg-red-500/25"
            >
              {t.deleteAccount}
            </button>
          ) : (
            <div className="rounded-xl border border-red-500/40 bg-red-500/15 p-4 space-y-3">
              <p className="text-sm font-semibold text-red-300">
                {t.deleteAccountWarn}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={deleteAccount}
                  disabled={actionLoading === "account"}
                  className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {actionLoading === "account" ? t.deleting : t.deleteForever}
                </button>
                <button
                  onClick={() => setConfirmAccount(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm text-ink-muted transition-colors hover:text-ink-primary"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
