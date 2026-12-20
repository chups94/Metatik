"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, WandSparkles, ChevronDown, ChevronUp, UserCircle, X } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useSubscription } from "@/hooks/useSubscription";
import { useLang } from "./language-provider";

const T = {
  fr: {
    genericError: "Une erreur est survenue.",
    networkError: "Erreur réseau. Réessaie dans quelques instants.",
    conceptLabel: "Décris ta vidéo TikTok",
    conceptPlaceholder: "Décris ta vidéo... Un chat qui danse, un burger en gros plan, un skit drôle...",
    importProfile: "Importer un profil IA",
    proOnly: "Fonctionnalité réservée aux plans Pro et Business.",
    noProfile: "Aucun profil.",
    createOne: "En créer un",
    advanced: "⚙️ Options avancées",
    duration: "Durée",
    hashtags: "Hashtags personnalisés",
    hashtagsPlaceholder: "#MonHashtag #Viral #FYP",
    preview: "👁️ Prévisualiser avant de poster",
    previewSub: "Vérifiez votre vidéo avant qu'elle soit publiée sur TikTok",
    generating: "Génération en cours…",
    submit: "Générer & Poster",
    loadingHint: "✨ L'IA génère ta vidéo, ça prend quelques minutes…",
    successPreviewA: "🎬 Vidéo en cours de génération ! Retrouve-la dans ton ",
    successPreviewLink: "tableau de bord",
    successPreviewB: " pour la valider.",
    successAuto: "🎉 Vidéo en cours de génération ! Elle sera publiée sur ton TikTok dans quelques minutes.",
    noTiktok: "Ton compte TikTok n'est pas lié.",
    connectHere: "Connecte-le ici",
    notSignedIn: "Connecte-toi pour générer une vidéo.",
    signIn: "Se connecter",
  },
  en: {
    genericError: "Something went wrong.",
    networkError: "Network error. Please try again in a moment.",
    conceptLabel: "Describe your TikTok video",
    conceptPlaceholder: "Describe your video... A dancing cat, a burger close-up, a funny skit...",
    importProfile: "Import an AI profile",
    proOnly: "Available on the Pro and Business plans only.",
    noProfile: "No profile yet.",
    createOne: "Create one",
    advanced: "⚙️ Advanced options",
    duration: "Length",
    hashtags: "Custom hashtags",
    hashtagsPlaceholder: "#MyHashtag #Viral #FYP",
    preview: "👁️ Preview before posting",
    previewSub: "Check your video before it goes live on TikTok",
    generating: "Generating…",
    submit: "Generate & Post",
    loadingHint: "✨ AI is generating your video, it takes a few minutes…",
    successPreviewA: "🎬 Your video is being generated! Find it in your ",
    successPreviewLink: "dashboard",
    successPreviewB: " to approve it.",
    successAuto: "🎉 Your video is being generated! It will be posted to your TikTok in a few minutes.",
    noTiktok: "Your TikTok account isn't linked.",
    connectHere: "Connect it here",
    notSignedIn: "Sign in to generate a video.",
    signIn: "Sign in",
  },
};

type ProfileOption = {
  id: string;
  name: string;
  avatarUrl: string | null;
  description: string;
};

type SubmitState = "idle" | "loading" | "success" | "error" | "no_tiktok" | "not_signed_in";

type Props = {
  tiktokConnected: boolean;
  isSignedIn: boolean;
};

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0] ?? "")
      .join("")
      .toUpperCase() || "P"
  );
}

export default function GenerateForm({ tiktokConnected, isSignedIn }: Props) {
  const { plan } = useSubscription();
  const isFree = plan === "free";
  const { lang } = useLang();
  const t = T[lang];
  const [concept, setConcept] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);

  // Profile import
  const [profiles, setProfiles] = useState<ProfileOption[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<ProfileOption | null>(null);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Options
  const [duration, setDuration] = useState("8");
  const [hashtags, setHashtags] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    if (isFree || !isSignedIn) return;
    fetch("/api/profiles")
      .then((r) => r.json())
      .then((d) => setProfiles(d.profiles ?? []))
      .catch(() => {});
  }, [isFree, isSignedIn]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setShowProfileDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
          language: lang,
          customHashtags,
          previewMode: isFree ? false : previewMode,
          creativeProfileId: selectedProfile?.id ?? null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.code === "NO_TIKTOK") {
          setStatus("no_tiktok");
        } else {
          setStatus("error");
          setErrorMessage(data.error ?? t.genericError);
        }
        return;
      }

      setStatus("success");
      setConcept("");
    } catch {
      setStatus("error");
      setErrorMessage(t.networkError);
    }
  };

  const selectClass =
    "w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20";

  return (
    <form onSubmit={onSubmit} className="w-full space-y-3">
      <label htmlFor="concept" className="sr-only">
        {t.conceptLabel}
      </label>

      <input
        id="concept"
        name="concept"
        value={concept}
        onChange={(e) => setConcept(e.target.value)}
        placeholder={t.conceptPlaceholder}
        disabled={status === "loading"}
        className="w-full rounded-xl border border-border bg-surface-2 px-4 py-4 text-sm text-ink-primary placeholder:text-ink-faint outline-none transition focus:border-accent/50 focus:ring-2 focus:ring-accent/20 disabled:opacity-50"
      />

      {/* Profile import */}
      <div className="relative" ref={profileDropdownRef}>
        {selectedProfile ? (
          <div className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 px-3 py-2">
            {selectedProfile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedProfile.avatarUrl} alt={selectedProfile.name} className="h-6 w-6 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent">
                {getInitials(selectedProfile.name)}
              </div>
            )}
            <span className="flex-1 truncate text-xs font-semibold text-accent">{selectedProfile.name}</span>
            <button
              type="button"
              onClick={() => setSelectedProfile(null)}
              className="flex-shrink-0 rounded p-0.5 text-ink-muted hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="group/profile relative">
            <button
              type="button"
              disabled={isFree}
              onClick={() => !isFree && setShowProfileDropdown((v) => !v)}
              className={`flex w-full items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary ${isFree ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <UserCircle className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="flex-1 text-left">{t.importProfile}</span>
              {isFree && <span className="text-xs opacity-60">🔒</span>}
            </button>
            {isFree && (
              <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1 w-56 -translate-x-1/2 opacity-0 invisible transition-all duration-150 group-hover/profile:opacity-100 group-hover/profile:visible">
                <div className="rounded-lg border px-3 py-2 text-xs text-white shadow-xl" style={{ background: "#1a1a1a", borderColor: "rgba(255,0,80,0.3)" }}>
                  {t.proOnly}
                </div>
              </div>
            )}
          </div>
        )}

        {showProfileDropdown && !isFree && (
          <div className="absolute left-0 right-0 top-full z-40 mt-1 rounded-2xl border border-border bg-surface p-2 shadow-xl">
            {profiles.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-ink-faint">
                {t.noProfile}{" "}
                <Link href="/profile" className="text-accent underline">
                  {t.createOne}
                </Link>
              </div>
            ) : (
              profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => { setSelectedProfile(p); setShowProfileDropdown(false); }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5"
                >
                  {p.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.avatarUrl} alt={p.name} className="h-7 w-7 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent">
                      {getInitials(p.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-ink-primary">{p.name}</p>
                    <p className="truncate text-xs text-ink-faint">{p.description}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Advanced options accordion */}
      <button
        type="button"
        onClick={() => setShowOptions((v) => !v)}
        className="flex w-full items-center justify-between rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary"
      >
        <span>{t.advanced}</span>
        {showOptions ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {showOptions && (
        <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs text-ink-faint">{t.duration}</label>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className={selectClass}>
              <option value="4">4s</option>
              <option value="6">6s</option>
              <option value="8">8s</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-faint">{t.hashtags}</label>
            <input
              type="text"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder={t.hashtagsPlaceholder}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
            />
          </div>
        </div>
      )}

      {/* Preview mode toggle */}
      <div className={`flex items-center justify-between rounded-xl border border-border px-4 py-3 ${isFree ? "opacity-40" : "cursor-pointer"}`}>
        <div>
          <span className="text-xs font-semibold text-ink-primary">
            {t.preview}
            {isFree && (
              <span className="group/prev relative ml-1.5 inline-block align-middle">
                🔒
                <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1 w-52 -translate-x-1/2 opacity-0 invisible transition-all duration-150 group-hover/prev:opacity-100 group-hover/prev:visible">
                  <span
                    className="block rounded-lg border px-3 py-2 text-xs font-normal text-white shadow-xl"
                    style={{ background: "#1a1a1a", borderColor: "rgba(255,0,80,0.3)" }}
                  >
                    {t.proOnly}
                  </span>
                </span>
              </span>
            )}
          </span>
          <p className="mt-0.5 text-xs text-ink-faint">{t.previewSub}</p>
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
            {t.generating}
          </>
        ) : (
          <>
            <WandSparkles className="h-4 w-4" />
            {t.submit}
          </>
        )}
      </motion.button>

      <div className="min-h-8 text-sm">
        {status === "loading" && (
          <p className="text-center text-xs text-ink-muted">
            {t.loadingHint}
          </p>
        )}
        {status === "success" && (
          <p className="rounded-xl border border-brand-teal/25 bg-brand-teal/10 px-4 py-2.5 text-brand-teal">
            {previewMode
              ? <>{t.successPreviewA}<Link href="/dashboard" className="font-semibold underline">{t.successPreviewLink}</Link>{t.successPreviewB}</>
              : t.successAuto}
          </p>
        )}
        {status === "no_tiktok" && (
          <p className="rounded-xl border border-brand-pink/25 bg-brand-pink/10 px-4 py-2.5 text-brand-pink">
            {t.noTiktok}{" "}
            <Link href="/api/tiktok/auth" className="font-semibold underline">
              {t.connectHere}
            </Link>
          </p>
        )}
        {status === "not_signed_in" && (
          <p className="rounded-xl border border-accent/25 bg-accent/10 px-4 py-2.5 text-accent-light">
            {t.notSignedIn}{" "}
            <Link href="/sign-in" className="font-semibold underline">
              {t.signIn}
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
