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
    <form onSubmit={onSubmit} className="w-full space-y-4">
      <label htmlFor="concept" className="sr-only">
        Enter your TikTok concept
      </label>

      <div className="relative">
        <Sparkles className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neon-cyan" />
        <input
          id="concept"
          name="concept"
          value={concept}
          onChange={(event) => setConcept(event.target.value)}
          placeholder="Try: Double smash burger, iPhone 17 Pro Max, neon jellyfish city..."
          className="neon-ring w-full rounded-xl border border-white/10 bg-black/40 py-4 pl-12 pr-4 font-body text-sm text-white placeholder:text-white/45 outline-none transition focus:border-neon-green/70 focus:ring-2 focus:ring-neon-green/35"
        />
      </div>

      <motion.button
        whileHover={{ scale: disabled ? 1 : 1.02 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        type="submit"
        disabled={disabled}
        className="group flex w-full items-center justify-center gap-2 rounded-xl border border-neon-green/30 bg-gradient-to-r from-neon-green/20 via-neon-cyan/15 to-neon-pink/20 px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.18em] text-neon-green transition disabled:cursor-not-allowed disabled:opacity-55"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Forging Video...
          </>
        ) : (
          <>
            <WandSparkles className="h-4 w-4 transition group-hover:rotate-12" />
            Generate Video
          </>
        )}
      </motion.button>

      <div className="min-h-10 text-sm font-body">
        {status === "success" && <p className="text-neon-green">{SUCCESS_MESSAGE}</p>}
        {status === "error" && <p className="text-red-300">{errorMessage}</p>}
        {status === "loading" && <p className="text-neon-cyan">Syncing your concept with the AI forge...</p>}
      </div>
    </form>
  );
}
