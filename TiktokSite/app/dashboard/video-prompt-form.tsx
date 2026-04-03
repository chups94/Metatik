"use client";

import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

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
      const response = await fetch("/api/generate-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not generate video.");
        return;
      }

      setStatus("success");
      setText("");
      setMessage("Your concept has been sent to the AI forge.");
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
        className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/45 outline-none focus:border-neon-green/70"
      />

      <button
        type="submit"
        disabled={status === "loading" || text.trim().length === 0}
        className="inline-flex items-center gap-2 rounded-lg border border-neon-green/45 bg-neon-green/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-neon-green disabled:opacity-55"
      >
        {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
        Generate Video
      </button>

      {message && (
        <p className={`text-sm ${status === "error" ? "text-red-300" : "text-neon-cyan"}`}>{message}</p>
      )}
    </form>
  );
}
