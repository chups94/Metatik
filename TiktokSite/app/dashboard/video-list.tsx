"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "@/components/language-provider";
import type { Lang } from "@/lib/i18n";

const T = {
  fr: {
    noPrompt: "Aucun prompt renseigné",
    dateLocale: "fr-FR",
    status: {
      expired: "❌ Échouée",
      generating: "⏳ Génération en cours…",
      ready_to_review: "👁️ En attente de validation",
      publishing: "📤 Publication en cours…",
      published: "✅ Publiée",
      cancelled: "🚫 Annulée",
      failed: "❌ Erreur",
    },
    publishError: "Erreur lors de la publication.",
    deleteError: "Erreur lors de la suppression.",
    networkError: "Erreur réseau.",
    videoTitle: "Vidéo TikTok",
    expired: "La génération a expiré.",
    hashtagsPlaceholder: "#MonHashtag #Viral #FYP",
    publishing: "Publication…",
    publish: "🚀 Publier",
    deleting: "Suppression…",
    delete: "🗑️ Supprimer",
    loading: "Chargement…",
    empty: "Aucune vidéo pour l'instant.",
    emptySub: "Génère ta première vidéo depuis la page d'accueil.",
  },
  en: {
    noPrompt: "No prompt provided",
    dateLocale: "en-GB",
    status: {
      expired: "❌ Failed",
      generating: "⏳ Generating…",
      ready_to_review: "👁️ Awaiting approval",
      publishing: "📤 Posting…",
      published: "✅ Posted",
      cancelled: "🚫 Cancelled",
      failed: "❌ Error",
    },
    publishError: "Error while posting.",
    deleteError: "Error while deleting.",
    networkError: "Network error.",
    videoTitle: "TikTok video",
    expired: "The generation timed out.",
    hashtagsPlaceholder: "#MyHashtag #Viral #FYP",
    publishing: "Posting…",
    publish: "🚀 Post",
    deleting: "Deleting…",
    delete: "🗑️ Delete",
    loading: "Loading…",
    empty: "No videos yet.",
    emptySub: "Generate your first video from the home page.",
  },
};

type VideoItem = {
  id: string;
  prompt: string;
  status: string;
  tiktokPostId: string | null;
  errorMessage: string | null;
  videoUrl: string | null;
  videoCaption: string | null;
  videoHashtags: string | null;
  previewMode: boolean;
  createdAt: string;
};

const ACTIVE_STATUSES = new Set(["pending", "generating", "publishing"]);

function getPromptPreview(prompt: string, lang: Lang, maxChars = 100): string {
  const clean = prompt.replace(/\s+/g, " ").trim();
  if (!clean) return T[lang].noPrompt;
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 50 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function formatVideoTitle(createdAt: string, lang: Lang): string {
  const formatted = new Date(createdAt).toLocaleDateString(T[lang].dateLocale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  return lang === "fr" ? formatted.replace(":", "h") : formatted;
}

function StatusBadge({ status }: { status: string }) {
  const s = T[useLang().lang].status;
  if (status === "expired") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
        {s.expired}
      </span>
    );
  }
  if (status === "pending" || status === "generating") {
    return (
      <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-400">
        {s.generating}
      </span>
    );
  }
  if (status === "ready_to_review") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 px-2.5 py-1 text-xs font-semibold text-yellow-400">
        {s.ready_to_review}
      </span>
    );
  }
  if (status === "publishing") {
    return (
      <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-400">
        {s.publishing}
      </span>
    );
  }
  if (status === "published") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-2.5 py-1 text-xs font-semibold text-brand-teal">
        {s.published}
      </span>
    );
  }
  if (status === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs font-semibold text-ink-faint">
        {s.cancelled}
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
        {s.failed}
      </span>
    );
  }
  return <span className="text-xs text-ink-faint">{status}</span>;
}

function VideoCard({
  video,
  onRefresh,
}: {
  video: VideoItem;
  onRefresh: () => void;
}) {
  const isExpired =
    (video.status === "generating" || video.status === "pending") &&
    Date.now() - new Date(video.createdAt).getTime() > 10 * 60 * 1000;
  const effectiveStatus = isExpired ? "expired" : video.status;
  const { lang } = useLang();
  const t = T[lang];

  const [caption, setCaption] = useState(video.videoCaption ?? "");
  const [hashtags, setHashtags] = useState(video.videoHashtags ?? "");
  const [publishing, setPublishing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handlePublish() {
    setPublishing(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/videos/${video.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption, hashtags }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error ?? t.publishError);
      } else {
        onRefresh();
      }
    } catch {
      setActionError(t.networkError);
    } finally {
      setPublishing(false);
    }
  }

  async function handleCancel() {
    setCancelling(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/videos/${video.id}/cancel`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error ?? t.deleteError);
      } else {
        onRefresh();
      }
    } catch {
      setActionError(t.networkError);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-primary">
            {t.videoTitle} · {formatVideoTitle(video.createdAt, lang)}
          </p>
          {video.prompt && (
            <p className="mt-0.5 truncate text-xs text-ink-faint" title={video.prompt}>
              {getPromptPreview(video.prompt, lang)}
            </p>
          )}
        </div>
        <StatusBadge status={effectiveStatus} />
      </div>

      {isExpired && (
        <p className="text-xs text-red-400">{t.expired}</p>
      )}

      {video.status === "failed" && video.errorMessage && (
        <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {video.errorMessage}
        </p>
      )}

      {video.status === "ready_to_review" && video.videoUrl && (
        <div className="space-y-3">
          <video
            src={video.videoUrl}
            controls
            autoPlay
            muted
            playsInline
            className="w-full max-h-80 rounded-xl bg-black object-contain"
          />

          <div>
            <label className="mb-1 block text-xs text-ink-faint">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none resize-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-faint">Hashtags</label>
            <input
              type="text"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder={t.hashtagsPlaceholder}
              className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
            />
          </div>

          {actionError && (
            <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {actionError}
            </p>
          )}

          <div className="flex gap-2">
            <button
              onClick={handlePublish}
              disabled={publishing || cancelling}
              className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {publishing ? t.publishing : t.publish}
            </button>
            <button
              onClick={handleCancel}
              disabled={publishing || cancelling}
              className="flex-1 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-400 transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {cancelling ? t.deleting : t.delete}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VideoList() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const t = T[useLang().lang];

  const fetchVideos = useCallback(async () => {
    try {
      const res = await fetch("/api/videos");
      if (!res.ok) return;
      const data = await res.json();
      setVideos(data.videos ?? []);
    } catch {
      // ignore network errors silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const hasActive = videos.some((v) => ACTIVE_STATUSES.has(v.status));
    if (hasActive) {
      intervalRef.current = setInterval(fetchVideos, 10_000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [videos, fetchVideos]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-ink-faint text-sm">
        {t.loading}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center">
        <p className="text-ink-muted text-sm">{t.empty}</p>
        <p className="mt-1 text-xs text-ink-faint">
          {t.emptySub}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} onRefresh={fetchVideos} />
      ))}
    </div>
  );
}
