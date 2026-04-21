"use client";

import { useMemo, useState } from "react";
import { Loader2, Sparkles, WandSparkles } from "lucide-react";
import { motion } from "framer-motion";

type SubmitState = "idle" | "loading" | "success" | "error";

const SUCCESS_MESSAGE =
  "Your concept has been sent to the AI forge! The video is being generated and will be automatically published to TikTok soon.";

export default function GenerateForm() {
  const [concept, setConcept] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const disabled = useMemo(() => {
    return status === "loading" || concept.trim().length < 3;
  }, [concept, status]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = concept.trim();
    if (trimmed.length < 3) return;

    const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
    if (!webhookUrl) {
      setStatus("error");
      setErrorMessage("Webhook URL is not configured. Add NEXT_PUBLIC_N8N_WEBHOOK_URL.");
      return;
    }

    try {
      setStatus("loading");
      setErrorMessage(null);

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: trimmed }),
      });

      if (!response.ok) {
        throw new Error(`Webhook request failed with status ${response.status}`);
      }

      setStatus("success");
      setConcept("");
    } catch (error) {
      setStatus("error");
      setErrorMessage("Could not send your concept right now. Please try again in a moment.");
      console.error("Webhook submit error", error);
    }
  };

  return (
    <form onSubmit={onSubmit} className="w-full space-y-3">
      <label htmlFor="concept" className="sr-only">
        Enter your TikTok concept
      </label>

      <div className="relative">
        <Sparkles className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-light" />
        <input
          id="concept"
          name="concept"
          value={concept}
          onChange={(event) => setConcept(event.target.value)}
          placeholder="Ex: Double smash burger, iPhone 17 Pro Max, neon jellyfish city..."
          className="w-full rounded-2xl border border-border bg-surface-2 py-4 pl-11 pr-4 text-sm text-ink-primary placeholder:text-ink-faint outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <motion.button
        whileHover={{ scale: disabled ? 1 : 1.02, y: disabled ? 0 : -2 }}
        whileTap={{ scale: disabled ? 1 : 0.97 }}
        type="submit"
        disabled={disabled}
        className="btn-shadow flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-display text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none transition-all duration-200"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Génération en cours…
          </>
        ) : (
          <>
            <WandSparkles className="h-4 w-4" />
            Generate Video
          </>
        )}
      </motion.button>

      <div className="min-h-8 text-sm">
        {status === "success" && (
          <p className="rounded-xl border border-brand-teal/25 bg-brand-teal/10 px-4 py-2 text-brand-teal">
            🎉 {SUCCESS_MESSAGE}
          </p>
        )}
        {status === "error" && (
          <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-2 text-red-400">
            {errorMessage}
          </p>
        )}
        {status === "loading" && (
          <p className="text-ink-muted text-center text-xs">
            ✨ Synchronisation avec le pipeline IA…
          </p>
        )}
      </div>
    </form>
  );
}