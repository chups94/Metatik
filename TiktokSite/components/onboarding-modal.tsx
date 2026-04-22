"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const steps = [
  {
    emoji: "💡",
    number: "01",
    title: "Écris ton idée",
    description:
      "Un skit drôle, une scène épique, un showcase produit… Décris ce que tu veux, MetaTik comprend tout.",
  },
  {
    emoji: "⚙️",
    number: "02",
    title: "Choisis tes options",
    description:
      "Durée, style, ambiance… Personnalise ta vidéo comme tu veux.",
  },
  {
    emoji: "🤖",
    number: "03",
    title: "L'IA fait le travail",
    description:
      "Notre IA génère une vidéo pro de 8 secondes et la poste automatiquement sur ton TikTok.",
  },
  {
    emoji: "📈",
    number: "04",
    title: "Fais exploser tes vues",
    description:
      "Poste régulièrement sans effort. L'algo TikTok récompense la constance. MetaTik gère tout.",
  },
];

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function OnboardingModal({ open, onClose }: Props) {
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
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-ink-primary">
                Comment ça marche ?
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                4 étapes. Zéro effort manuel.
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
              C&apos;est parti 🚀
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}