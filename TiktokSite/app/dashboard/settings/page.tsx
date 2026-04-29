"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PLAN_LIMITS, PlanType } from "@/lib/plans";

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setShowUpgradeBanner(params.get("upgrade") === "true");
  }, []);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Erreur de chargement"))
      .finally(() => setLoading(false));
  }, []);

  async function unlinkTikTok() {
    setActionLoading("tiktok");
    setError(null);
    try {
      const res = await fetch("/api/tiktok/unlink", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setData((d) => (d ? { ...d, tiktokAccount: null } : d));
    } catch {
      setError("Erreur lors de la déliaison TikTok.");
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
      setError("Erreur lors de la suppression des vidéos.");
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
      setError("Erreur lors de la suppression du compte.");
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen px-8 pb-16 pt-8">
        <div className="mx-auto max-w-2xl flex items-center justify-center py-24 text-sm text-ink-faint">
          Chargement…
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen px-8 pb-16 pt-8">
        <div className="mx-auto max-w-2xl">
          <p className="text-center text-sm text-red-400">{error ?? "Erreur de chargement"}</p>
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
    ? new Date(data.subscription.quotaResetAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";
  const periodEndDate = data.subscription.stripeCurrentPeriodEnd
    ? new Date(data.subscription.stripeCurrentPeriodEnd).toLocaleDateString("fr-FR", {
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
      else setError(d.error ?? "Impossible d'ouvrir le portail.");
    } catch {
      setError("Erreur réseau.");
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <main className="min-h-screen px-8 pb-16 pt-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="font-display text-3xl font-extrabold text-ink-primary">⚙️ Paramètres</h1>

        {showUpgradeBanner && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span>🔒 Cette fonctionnalité est réservée aux plans Pro et Business. Découvrez nos offres ci-dessous.</span>
            <Link href="/#pricing" className="whitespace-nowrap font-semibold text-accent underline-offset-2 hover:underline">
              Voir les tarifs →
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
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-faint">📋 Mon plan</h2>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xl font-extrabold text-ink-primary">
                {planMeta.badge && <span className="mr-1.5">{planMeta.badge}</span>}
                {planMeta.label}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {used} / {total} vidéos utilisées ce mois
              </p>
            </div>
            <div className="flex flex-shrink-0 flex-wrap gap-2">
              {hasStripeSubscription ? (
                <button
                  onClick={openPortal}
                  disabled={actionLoading === "portal"}
                  className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20 disabled:opacity-50"
                >
                  {actionLoading === "portal" ? "Chargement…" : "Gérer mon abonnement →"}
                </button>
              ) : (
                <Link
                  href="/#pricing"
                  className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20"
                >
                  Changer de plan →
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
              <span>
                🎁 {data.subscription.bonusVideos} vidéo
                {data.subscription.bonusVideos > 1 ? "s" : ""} bonus restante
                {data.subscription.bonusVideos > 1 ? "s" : ""}
              </span>
            )}
            <span>🔄 Reset le {resetDate}</span>
            {periodEndDate && !cancelAtPeriodEnd && (
              <span>📅 Renouvellement le {periodEndDate}</span>
            )}
          </div>

          {cancelAtPeriodEnd && periodEndDate && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-300">
              ⚠️ Votre abonnement sera annulé le <strong>{periodEndDate}</strong>. Vous conservez l&apos;accès jusqu&apos;à cette date.
            </div>
          )}
        </div>

        {/* ── User data ── */}
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-faint">👤 Données personnelles</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Email</span>
              <span className="text-ink-primary">{data.clerkEmail}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Membre depuis</span>
              <span className="text-ink-primary">
                {new Date(data.user.createdAt).toLocaleDateString("fr-FR", {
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
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-faint">🎵 Compte TikTok</h2>
          {data.tiktokAccount ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-brand-teal">
                ✅ Connecté : {data.tiktokAccount.displayName ?? "TikTok lié"}
              </p>
              <button
                onClick={unlinkTikTok}
                disabled={actionLoading === "tiktok"}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
              >
                {actionLoading === "tiktok" ? "Déliaison…" : "Délier le compte"}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-muted">❌ Aucun compte TikTok lié</p>
              <Link
                href="/api/tiktok/auth"
                className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-all hover:bg-accent/20"
              >
                Lier mon TikTok
              </Link>
            </div>
          )}
        </div>

        {/* ── Danger zone ── */}
        <div className="rounded-2xl border border-red-500/20 bg-surface p-6 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-red-400">🔒 Zone dangereuse</h2>

          {!confirmVideos ? (
            <button
              onClick={() => setConfirmVideos(true)}
              className="w-full rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
            >
              Supprimer toutes mes vidéos
            </button>
          ) : (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 space-y-3">
              <p className="text-sm text-red-300">
                Toutes tes vidéos seront supprimées définitivement. Cette action est irréversible.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={deleteVideos}
                  disabled={actionLoading === "videos"}
                  className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {actionLoading === "videos" ? "Suppression…" : "Confirmer"}
                </button>
                <button
                  onClick={() => setConfirmVideos(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm text-ink-muted transition-colors hover:text-ink-primary"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {!confirmAccount ? (
            <button
              onClick={() => setConfirmAccount(true)}
              className="w-full rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-400 transition-colors hover:bg-red-500/25"
            >
              Supprimer mon compte
            </button>
          ) : (
            <div className="rounded-xl border border-red-500/40 bg-red-500/15 p-4 space-y-3">
              <p className="text-sm font-semibold text-red-300">
                Ton compte MetaTik et toutes tes données (vidéos, planifications, profil IA) seront
                supprimés définitivement.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={deleteAccount}
                  disabled={actionLoading === "account"}
                  className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {actionLoading === "account" ? "Suppression…" : "Supprimer définitivement"}
                </button>
                <button
                  onClick={() => setConfirmAccount(false)}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm text-ink-muted transition-colors hover:text-ink-primary"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
