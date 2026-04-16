"use client";

import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import Link from "next/link";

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
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Ex: Double smash burger in chrome lava"
        disabled={status === "loading"}
        className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-neon-green/70 disabled:opacity-50"
      />

      <button
        type="submit"
        disabled={status === "loading" || text.trim().length === 0}
        className="inline-flex items-center gap-2 rounded-lg border border-neon-green/45 bg-neon-green/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-neon-green disabled:opacity-55"
      >
        {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
        {status === "loading" ? "Generating..." : "Generate Video"}
      </button>

      {status === "loading" && (
        <p className="text-sm text-white/60">
          Ta vidéo est en cours de génération, ça peut prendre 2–3 minutes…
        </p>
      )}

      {status === "success" && (
        <p className="text-sm text-neon-cyan">
          ✓ Concept envoyé au pipeline IA ! Ta vidéo sera publiée sur TikTok dans quelques minutes.
        </p>
      )}

      {status === "no_tiktok" && (
        <p className="text-sm text-neon-pink">
          Ton compte TikTok n&apos;est pas lié.{" "}
          <Link href="/api/tiktok/auth" className="underline text-neon-cyan">
            Connecte ton compte TikTok
          </Link>
        </p>
      )}

      {status === "error" && message && (
        <p className="text-sm text-red-300">{message}</p>
      )}
    </form>
  );
}