"use client";

import { useState } from "react";

const STYLES = [
  { value: "", label: "Auto" },
  { value: "humor", label: "Humour / Skit" },
  { value: "cinematic", label: "Cinématique" },
  { value: "showcase", label: "Showcase produit" },
  { value: "motivation", label: "Motivation" },
  { value: "asmr", label: "ASMR / Satisfying" },
  { value: "educational", label: "Éducatif" },
];

const TONES = [
  { value: "", label: "Auto" },
  { value: "hype", label: "Hype" },
  { value: "calm", label: "Calme" },
  { value: "funny", label: "Drôle" },
  { value: "dramatic", label: "Dramatique" },
  { value: "mysterious", label: "Mystérieux" },
];

const LANGUAGES = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "ar", label: "العربية" },
];

type Profile = {
  description: string;
  style: string | null;
  tone: string | null;
  language: string;
} | null;

export default function CreativeProfileForm({ initial }: { initial: Profile }) {
  const [description, setDescription] = useState(initial?.description ?? "");
  const [style, setStyle] = useState(initial?.style ?? "");
  const [tone, setTone] = useState(initial?.tone ?? "");
  const [language, setLanguage] = useState(initial?.language ?? "fr");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, style, tone, language }),
      });
      setStatus(res.ok ? "saved" : "error");
    } catch {
      setStatus("error");
    }
  }

  const selectClass =
    "w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-ink-muted">
          Décris ton personnage / univers / style visuel
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Un chat roux astronaute dans un univers cartoon coloré, toujours en train de flotter dans l'espace"
          maxLength={500}
          rows={4}
          className="w-full resize-none rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm text-ink-primary placeholder:text-ink-faint outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/20"
        />
        <p className="mt-1 text-right text-xs text-ink-faint">{description.length}/500</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink-muted">Style par défaut</label>
          <select value={style} onChange={(e) => setStyle(e.target.value)} className={selectClass}>
            {STYLES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink-muted">Ton par défaut</label>
          <select value={tone} onChange={(e) => setTone(e.target.value)} className={selectClass}>
            {TONES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink-muted">Langue</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className={selectClass}>
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "saving"}
        className="btn-shadow rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {status === "saving" ? "Sauvegarde…" : "Sauvegarder"}
      </button>

      {status === "saved" && (
        <p className="text-sm text-brand-teal">✓ Profil sauvegardé !</p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-400">Erreur lors de la sauvegarde. Réessaie.</p>
      )}
    </form>
  );
}
