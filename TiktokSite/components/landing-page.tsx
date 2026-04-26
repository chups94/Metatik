"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import GenerateForm from "./generate-form";
import Header from "./header";
import OnboardingModal from "./onboarding-modal";

const processSteps = [
  { emoji: "💡", label: "Idée", desc: "Décris ton concept en quelques mots" },
  { emoji: "⚙️", label: "Options", desc: "Style, durée, ambiance" },
  { emoji: "🤖", label: "IA génère", desc: "Vidéo pro en quelques minutes" },
  { emoji: "📈", label: "TikTok", desc: "Publication automatique" },
];

type LandingPageProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
  isSignedIn: boolean;
  tiktokStatus?: string | null;
  creativeProfile?: { style: string | null; tone: string | null; language: string } | null;
};

export default function LandingPage({
  tiktokConnected,
  tiktokDisplayName,
  tiktokAvatarUrl,
  isSignedIn,
  tiktokStatus,
  creativeProfile,
}: LandingPageProps) {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(Boolean(tiktokStatus));

  // Auto-show onboarding modal on first login ever
  useEffect(() => {
    if (!isSignedIn) return;
    const seen = localStorage.getItem("metatik_onboarding_seen");
    if (!seen) setShowOnboarding(true);
  }, [isSignedIn]);

  // Auto-dismiss TikTok status banner after 5 s
  useEffect(() => {
    if (!tiktokStatus) return;
    const timer = setTimeout(() => setBannerVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [tiktokStatus]);

  function openOnboarding() {
    setShowOnboarding(true);
  }

  function closeOnboarding() {
    setShowOnboarding(false);
    localStorage.setItem("metatik_onboarding_seen", "true");
  }

  const bannerConfig =
    tiktokStatus === "already_linked"
      ? {
          border: "border-brand-pink/40",
          bg: "bg-brand-pink/10",
          title: "⚠️ Compte TikTok déjà utilisé",
          titleColor: "text-brand-pink",
          body: "Ce compte TikTok est déjà lié à un autre compte MetaTik. Utilise un autre compte TikTok ou contacte le support.",
        }
      : tiktokStatus === "error"
      ? {
          border: "border-red-500/40",
          bg: "bg-red-500/10",
          title: "❌ Erreur de connexion TikTok",
          titleColor: "text-red-400",
          body: "La connexion à TikTok a échoué. Réessaie ou contacte le support si le problème persiste.",
        }
      : tiktokStatus === "success"
      ? {
          border: "border-brand-teal/40",
          bg: "bg-brand-teal/10",
          title: "🎵 TikTok connecté avec succès !",
          titleColor: "text-brand-teal",
          body: null,
        }
      : null;

  return (
    <main className="min-h-screen bg-base text-ink-primary">
      <Header
        tiktokConnected={tiktokConnected}
        tiktokDisplayName={tiktokDisplayName}
        tiktokAvatarUrl={tiktokAvatarUrl}
        onOpenOnboarding={openOnboarding}
      />

      {/* TikTok status banner */}
      {bannerVisible && bannerConfig && (
        <div className="fixed left-1/2 top-20 z-40 w-full max-w-lg -translate-x-1/2 px-4">
          <div
            className={`relative rounded-2xl border ${bannerConfig.border} ${bannerConfig.bg} px-5 py-4 shadow-lg backdrop-blur-sm`}
          >
            <button
              onClick={() => setBannerVisible(false)}
              className="absolute right-3 top-3 text-ink-faint transition-colors hover:text-ink-primary"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
            <p className={`pr-6 text-sm font-semibold ${bannerConfig.titleColor}`}>
              {bannerConfig.title}
            </p>
            {bannerConfig.body && (
              <p className="mt-1 text-xs text-ink-muted">{bannerConfig.body}</p>
            )}
          </div>
        </div>
      )}

      {/* ── HERO ── */}
      <section className="px-6 pb-24 pt-32 md:px-10 md:pt-40">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-4xl font-extrabold leading-tight md:text-6xl">
              Tes vidéos TikTok.{" "}
              <span className="bg-gradient-to-r from-accent to-brand-teal bg-clip-text text-transparent">
                Générées par l&apos;IA.
              </span>{" "}
              Postées automatiquement.
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base text-ink-muted md:text-lg">
              Décris ton idée, l&apos;IA crée la vidéo, MetaTik la publie sur ton TikTok.
              <br className="hidden md:block" />
              Zero effort, maximum de vues.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mx-auto mt-10 max-w-xl rounded-2xl border border-border bg-surface p-6"
          >
            <GenerateForm tiktokConnected={tiktokConnected} isSignedIn={isSignedIn} creativeProfile={creativeProfile} />
          </motion.div>
        </div>
      </section>

      {/* ── 4-STEP PROCESS ── */}
      <section className="px-6 pb-24 md:px-10">
        <div className="mx-auto max-w-4xl">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-10 text-center font-display text-3xl font-bold md:text-4xl"
          >
            De l&apos;idée au TikTok en 4 étapes
          </motion.h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {processSteps.map((step, i) => (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-2xl border border-border bg-surface p-5 text-center"
              >
                <span className="text-3xl">{step.emoji}</span>
                <p className="mt-3 font-display text-sm font-bold text-ink-primary">
                  {step.label}
                </p>
                <p className="mt-1 text-xs text-ink-muted">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA — non-connected users only ── */}
      {!isSignedIn && (
        <section className="px-6 pb-32 md:px-10">
          <div className="mx-auto max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-border bg-surface p-10 text-center"
            >
              <h2 className="font-display text-2xl font-bold md:text-3xl">
                Prêt à automatiser ton TikTok ?
              </h2>
              <p className="mt-3 text-ink-muted">
                Rejoins des créateurs qui postent sans effort, chaque jour.
              </p>
              <Link
                href="/sign-up"
                className="btn-shadow mt-6 inline-block rounded-xl bg-accent px-8 py-4 font-bold text-white transition-opacity hover:opacity-90"
              >
                Créer ma première vidéo
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* ── FOOTER ── */}
      <footer className="border-t border-border px-6 py-8 text-center text-xs text-ink-muted">
        <p>MetaTik © 2026</p>
        <div className="mt-2 flex justify-center gap-4">
          <Link href="/terms" className="transition-colors hover:text-ink-primary">
            Terms
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-ink-primary">
            Privacy
          </Link>
        </div>
      </footer>

      {/* Onboarding modal */}
      <OnboardingModal open={showOnboarding} onClose={closeOnboarding} />
    </main>
  );
}