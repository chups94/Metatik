"use client";

import { useMemo, useState } from "react";
import { Loader2, WandSparkles } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

type SubmitState = "idle" | "loading" | "success" | "error" | "no_tiktok" | "not_signed_in";

type Props = {
  tiktokConnected: boolean;
  isSignedIn: boolean;
};

export default function GenerateForm({ tiktokConnected, isSignedIn }: Props) {
  const [concept, setConcept] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const disabled = useMemo(
    () => status === "loading" || concept.trim().length < 3,
    [concept, status],
  );

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = concept.trim();
    if (trimmed.length < 3) return;

    if (!isSignedIn) {
      setStatus("not_signed_in");
      return;
    }

    if (!tiktokConnected) {
      setStatus("no_tiktok");
      return;
    }

    try {
      setStatus("loading");
      setErrorMessage(null);

      const response = await fetch("/api/videos/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.code === "NO_TIKTOK") {
          setStatus("no_tiktok");
        } else {
          setStatus("error");
          setErrorMessage(data.error ?? "Une erreur est survenue.");
        }
        return;
      }

      setStatus("success");
      setConcept("");
    } catch {
      setStatus("error");
      setErrorMessage("Erreur réseau. Réessaie dans quelques instants.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="w-full space-y-3">
      <label htmlFor="concept" className="sr-only">
        Décris ta vidéo TikTok
      </label>

      <input
        id="concept"
        name="concept"
        value={concept}
        onChange={(e) => setConcept(e.target.value)}
        placeholder="Décris ta vidéo... Un chat qui danse, un burger en gros plan, un skit drôle..."
        disabled={status === "loading"}
        className="w-full rounded-xl border border-border bg-surface-2 px-4 py-4 text-sm text-ink-primary placeholder:text-ink-faint outline-none transition focus:border-accent/50 focus:ring-2 focus:ring-accent/20 disabled:opacity-50"
      />

      <motion.button
        whileHover={{ scale: disabled ? 1 : 1.01 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        type="submit"
        disabled={disabled}
        className="btn-shadow flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 font-display text-sm font-bold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Génération en cours…
          </>
        ) : (
          <>
            <WandSparkles className="h-4 w-4" />
            Générer &amp; Poster
          </>
        )}
      </motion.button>

      <div className="min-h-8 text-sm">
        {status === "loading" && (
          <p className="text-center text-xs text-ink-muted">
            ✨ L&apos;IA génère ta vidéo, ça prend quelques minutes…
          </p>
        )}
        {status === "success" && (
          <p className="rounded-xl border border-brand-teal/25 bg-brand-teal/10 px-4 py-2.5 text-brand-teal">
            🎉 Vidéo en cours de génération ! Elle sera publiée sur ton TikTok dans quelques minutes.
          </p>
        )}
        {status === "no_tiktok" && (
          <p className="rounded-xl border border-brand-pink/25 bg-brand-pink/10 px-4 py-2.5 text-brand-pink">
            Ton compte TikTok n&apos;est pas lié.{" "}
            <Link href="/api/tiktok/auth" className="font-semibold underline">
              Connecte-le ici
            </Link>
          </p>
        )}
        {status === "not_signed_in" && (
          <p className="rounded-xl border border-accent/25 bg-accent/10 px-4 py-2.5 text-accent-light">
            Connecte-toi pour générer une vidéo.{" "}
            <Link href="/sign-in" className="font-semibold underline">
              Se connecter
            </Link>
          </p>
        )}
        {status === "error" && (
          <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-2.5 text-red-400">
            {errorMessage}
          </p>
        )}
      </div>
    </form>
  );
}