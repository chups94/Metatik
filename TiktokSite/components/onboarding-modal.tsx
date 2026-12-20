"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useLang } from "./language-provider";

const EMOJIS = ["💡", "⚙️", "🤖", "📈"];

const T = {
  fr: {
    steps: [
      { title: "Écris ton idée", description: "Un skit drôle, une scène épique, un showcase produit… Décris ce que tu veux, MetaTik comprend tout." },
      { title: "Choisis tes options", description: "Durée, style, ambiance… Personnalise ta vidéo comme tu veux." },
      { title: "L'IA fait le travail", description: "Notre IA génère une vidéo pro de 8 secondes et la poste automatiquement sur ton TikTok." },
      { title: "Fais exploser tes vues", description: "Poste régulièrement sans effort. L'algo TikTok récompense la constance. MetaTik gère tout." },
    ],
    close: "Fermer",
    title: "Comment ça marche ?",
    subtitle: "4 étapes. Zéro effort manuel.",
    cta: "C'est parti 🚀",
  },
  en: {
    steps: [
      { title: "Write your idea", description: "A funny skit, an epic scene, a product showcase… Describe what you want, MetaTik gets it." },
      { title: "Pick your options", description: "Length, style, mood… Customize your video however you like." },
      { title: "AI does the work", description: "Our AI generates a pro 8-second video and posts it to your TikTok automatically." },
      { title: "Blow up your views", description: "Post consistently with zero effort. The TikTok algorithm rewards consistency. MetaTik handles it all." },
    ],
    close: "Close",
    title: "How does it work?",
    subtitle: "4 steps. Zero manual effort.",
    cta: "Let's go 🚀",
  },
};

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function OnboardingModal({ open, onClose }: Props) {
  const t = T[useLang().lang];
  const steps = t.steps.map((s, i) => ({ ...s, emoji: EMOJIS[i], number: `0${i + 1}` }));
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="onboarding-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            key="onboarding-modal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-2xl rounded-2xl border border-border bg-surface p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-lg p-1 text-ink-muted transition-colors hover:text-ink-primary"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-ink-primary">
                {t.title}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {t.subtitle}
              </p>
            </div>

            {/* Steps grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {steps.map((step, i) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.3, ease: "easeOut" }}
                  className="rounded-xl border border-border bg-surface-2 p-5"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <span className="text-2xl">{step.emoji}</span>
                    <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-bold text-accent">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mb-1.5 font-display text-sm font-bold text-ink-primary">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* CTA */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.3 }}
              onClick={onClose}
              className="btn-shadow mt-6 w-full rounded-xl bg-accent py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              {t.cta}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}