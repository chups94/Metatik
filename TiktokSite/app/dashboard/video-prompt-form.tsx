"use client";

import { FormEvent, useState } from "react";
import { Loader2, WandSparkles } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

type Status = "idle" | "loading" | "success" | "error" | "no_tiktok";

export function VideoPromptForm() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = text.trim();
    if (!trimmed) return;

    setStatus("loading");
    setMessage(null);

    try {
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
          setMessage(data.error ?? "Could not generate video.");
        }
        return;
      }

      setStatus("success");
      setText("");
      setMessage(null);
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Ex: Double smash burger fondant dans du chrome liquide…"
        disabled={status === "loading"}
        rows={3}
        className="w-full resize-none rounded-2xl border border-border bg-surface-2 px-4 py-3 text-sm text-ink-primary placeholder:text-ink-faint outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20 disabled:opacity-50"
      />

      <motion.button
        whileHover={{ scale: status === "loading" || !text.trim() ? 1 : 1.02, y: status === "loading" || !text.trim() ? 0 : -2 }}
        whileTap={{ scale: 0.97 }}
        type="submit"
        disabled={status === "loading" || text.trim().length === 0}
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

      {status === "loading" && (
        <p className="text-center text-xs text-ink-muted">
          ✨ Ta vidéo est en cours de génération, ça peut prendre 2–3 minutes…
        </p>
      )}

      {status === "success" && (
        <div className="rounded-2xl border border-brand-teal/25 bg-brand-teal/10 px-4 py-3">
          <p className="text-sm font-semibold text-brand-teal">🎉 Concept envoyé !</p>
          <p className="mt-0.5 text-xs text-ink-muted">Ta vidéo sera publiée sur TikTok dans quelques minutes.</p>
        </div>
      )}

      {status === "no_tiktok" && (
        <div className="rounded-2xl border border-brand-pink/25 bg-brand-pink/10 px-4 py-3">
          <p className="text-sm text-brand-pink">
            Ton compte TikTok n&apos;est pas lié.{" "}
            <Link href="/api/tiktok/auth" className="font-semibold underline">
              Connecte-le ici
            </Link>
          </p>
        </div>
      )}

      {status === "error" && message && (
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3">
          <p className="text-sm text-red-400">{message}</p>
        </div>
      )}
    </form>
  );
}