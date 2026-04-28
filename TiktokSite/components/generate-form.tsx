"use client";

import { useMemo, useState } from "react";
import { Loader2, WandSparkles, ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSubscription } from "@/hooks/useSubscription";

type SubmitState = "idle" | "loading" | "success" | "error" | "no_tiktok" | "not_signed_in";

type CreativeProfileData = {
  style?: string | null;
  tone?: string | null;
  language?: string | null;
} | null;

type Props = {
  tiktokConnected: boolean;
  isSignedIn: boolean;
  creativeProfile?: CreativeProfileData;
};


export default function GenerateForm({ tiktokConnected, isSignedIn, creativeProfile }: Props) {
  const { plan } = useSubscription();
  const isFree = plan === "free";
  const [concept, setConcept] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);

  // Options — pre-filled from creative profile
  const [duration, setDuration] = useState("8");
  const [hashtags, setHashtags] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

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

    const customHashtags = hashtags.trim().split(/\s+/).filter(Boolean);

    try {
      setStatus("loading");
      setErrorMessage(null);

      const response = await fetch("/api/videos/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          duration: Number(duration),
          style: null,
          tone: null,
          language: "fr",
          customHashtags,
          previewMode: isFree ? false : previewMode,
        }),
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

  const selectClass =
    "w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20";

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

      {/* Advanced options accordion */}
      <button
        type="button"
        onClick={() => setShowOptions((v) => !v)}
        className="flex w-full items-center justify-between rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary"
      >
        <span>⚙️ Options avancées</span>
        {showOptions ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {showOptions && (
        <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Durée</label>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className={selectClass}>
              <option value="4">4s</option>
              <option value="6">6s</option>
              <option value="8">8s</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-faint">Hashtags personnalisés</label>
            <input
              type="text"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder="#MonHashtag #Viral #FYP"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
            />
          </div>
        </div>
      )}

      {/* Preview mode toggle */}
      <div className={`flex items-center justify-between rounded-xl border border-border px-4 py-3 ${isFree ? "opacity-40" : "cursor-pointer"}`}>
        <div>
          <span className="text-xs font-semibold text-ink-primary">
            👁️ Prévisualiser avant de poster
            {isFree && (
              <span className="group/prev relative ml-1.5 inline-block align-middle">
                🔒
                <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1 w-52 -translate-x-1/2 opacity-0 invisible transition-all duration-150 group-hover/prev:opacity-100 group-hover/prev:visible">
                  <span
                    className="block rounded-lg border px-3 py-2 text-xs font-normal text-white shadow-xl"
                    style={{ background: "#1a1a1a", borderColor: "rgba(255,0,80,0.3)" }}
                  >
                    Fonctionnalité réservée aux plans Pro et Business.
                  </span>
                </span>
              </span>
            )}
          </span>
          <p className="mt-0.5 text-xs text-ink-faint">Vérifiez votre vidéo avant qu&apos;elle soit publiée sur TikTok</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={previewMode}
          disabled={isFree}
          onClick={() => !isFree && setPreviewMode((v) => !v)}
          className={`relative ml-4 h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${previewMode && !isFree ? "bg-accent" : "bg-border"} ${isFree ? "cursor-not-allowed" : ""}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${previewMode && !isFree ? "translate-x-5" : "translate-x-0"}`}
          />
        </button>
      </div>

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
            {previewMode
              ? <>🎬 Vidéo en cours de génération ! Retrouve-la dans ton <Link href="/dashboard" className="font-semibold underline">tableau de bord</Link> pour la valider.</>
              : "🎉 Vidéo en cours de génération ! Elle sera publiée sur ton TikTok dans quelques minutes."}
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
