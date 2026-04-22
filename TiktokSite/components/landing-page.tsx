"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap, Bot, Rocket, X } from "lucide-react";
import GenerateForm from "./generate-form";
import Header from "./header";
import { useEffect, useState } from "react";

const demoFrames = [
  { title: "Molten Burgerverse", emoji: "🍔", color: "from-accent/30 to-brand-pink/20" },
  { title: "Hyperphone Teardown", emoji: "📱", color: "from-brand-pink/30 to-brand-yellow/20" },
  { title: "Candy Nebula Core", emoji: "🍬", color: "from-brand-teal/30 to-accent/20" },
];

const steps = [
  {
    title: "Décris un concept",
    body: "Tape n'importe quel objet, style ou ambiance. Tes mots deviennent la graine d'un voyage macro.",
    icon: Sparkles,
    color: "bg-accent/15 text-accent-light",
  },
  {
    title: "Le pipeline IA s'exécute",
    body: "n8n chaîne Gemini, Veo et l'automatisation TikTok en coulisses.",
    icon: Bot,
    color: "bg-brand-pink/15 text-brand-pink",
  },
  {
    title: "Auto-publié sur TikTok",
    body: "Ta vidéo infinite zoom est rendue et publiée sans aucune édition manuelle.",
    icon: Rocket,
    color: "bg-brand-teal/15 text-brand-teal",
  },
];

type LandingPageProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
  isSignedIn: boolean;
  tiktokStatus?: string | null;
};

export default function LandingPage({ tiktokConnected, tiktokDisplayName, tiktokAvatarUrl, isSignedIn, tiktokStatus }: LandingPageProps) {
  const [bannerVisible, setBannerVisible] = useState(Boolean(tiktokStatus));

  useEffect(() => {
    if (!tiktokStatus) return;
    const timer = setTimeout(() => setBannerVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [tiktokStatus]);

  const bannerConfig = tiktokStatus === "already_linked"
    ? { border: "border-brand-pink/40", bg: "bg-brand-pink/10", title: "⚠️ Compte TikTok déjà utilisé", titleColor: "text-brand-pink", body: "Ce compte TikTok est déjà lié à un autre compte MetaTik. Utilise un autre compte TikTok ou contacte le support." }
    : tiktokStatus === "error"
    ? { border: "border-red-500/40", bg: "bg-red-500/10", title: "❌ Erreur de connexion TikTok", titleColor: "text-red-400", body: "La connexion à TikTok a échoué. Réessaie ou contacte le support si le problème persiste." }
    : tiktokStatus === "success"
    ? { border: "border-brand-teal/40", bg: "bg-brand-teal/10", title: "🎵 TikTok connecté avec succès !", titleColor: "text-brand-teal", body: null }
    : null;

  return (
    <main className="relative overflow-hidden">
      <Header
        tiktokConnected={tiktokConnected}
        tiktokDisplayName={tiktokDisplayName}
        tiktokAvatarUrl={tiktokAvatarUrl}
      />

      {bannerVisible && bannerConfig && (
        <div className="fixed left-1/2 top-20 z-40 w-full max-w-lg -translate-x-1/2 px-4">
          <div className={`relative rounded-2xl border ${bannerConfig.border} ${bannerConfig.bg} px-5 py-4 shadow-lg backdrop-blur-sm`}>
            <button
              onClick={() => setBannerVisible(false)}
              className="absolute right-3 top-3 text-ink-faint hover:text-ink-primary transition-colors"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
            <p className={`text-sm font-semibold pr-6 ${bannerConfig.titleColor}`}>{bannerConfig.title}</p>
            {bannerConfig.body && (
              <p className="mt-1 text-xs text-ink-muted">{bannerConfig.body}</p>
            )}
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative px-6 pb-24 pt-28 md:px-10 md:pt-36">
        {/* Soft glow background */}
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[120px]" />

        <div className="relative mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mx-auto max-w-2xl text-center"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent-light"
            >
              <Zap className="h-3 w-3" />
              AI TikTok Video Forge
            </motion.span>

            <h1 className="font-display text-4xl font-extrabold leading-[1.1] text-ink-primary md:text-6xl">
              Transforme n&apos;importe quel objet en{" "}
              <span className="bg-gradient-to-r from-accent to-brand-pink bg-clip-text text-transparent">
                TikTok viral
              </span>
            </h1>

            <p className="mt-5 text-base text-ink-muted md:text-lg">
              Tape un concept. Notre stack IA autonome le transforme en cinématique macro surréaliste et le poste sur TikTok pour toi.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: "easeOut" }}
            className="card-glow mx-auto mt-10 max-w-xl rounded-3xl border border-border bg-surface p-6"
          >
            <GenerateForm tiktokConnected={tiktokConnected} isSignedIn={isSignedIn} />
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 pb-24 md:px-10">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-10 text-center"
          >
            <h2 className="font-display text-3xl font-bold text-ink-primary md:text-4xl">
              Comment ça marche 🪄
            </h2>
            <p className="mt-3 text-ink-muted">Trois étapes, zéro effort manuel</p>
          </motion.div>

          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.article
                  key={step.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="rounded-3xl border border-border bg-surface p-6"
                >
                  <div className={`mb-4 inline-flex rounded-2xl p-3 ${step.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-ink-muted">
                    {index + 1}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-ink-primary">{step.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{step.body}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent generations */}
      <section className="px-6 pb-32 md:px-10">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-10 text-center"
          >
            <h2 className="font-display text-3xl font-bold text-ink-primary md:text-4xl">
              Générations récentes ✨
            </h2>
          </motion.div>

          <div className="flex justify-center gap-6 flex-wrap">
            {demoFrames.map((frame, index) => (
              <motion.div
                key={frame.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="w-full max-w-[180px]"
              >
                <div className="relative aspect-[9/16] overflow-hidden rounded-3xl border border-border bg-surface">
                  <div className={`h-full w-full bg-gradient-to-b ${frame.color} animate-pulse_soft`} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <span className="text-3xl animate-float">{frame.emoji}</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 rounded-b-3xl bg-surface/80 p-3 text-center text-xs font-semibold text-ink-primary backdrop-blur-sm">
                    {frame.title}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}