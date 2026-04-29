"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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

function getPromptPreview(prompt: string, maxChars = 100): string {
  const clean = prompt.replace(/\s+/g, " ").trim();
  if (!clean) return "Aucun prompt renseigné";
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 50 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function formatVideoTitle(createdAt: string): string {
  return new Date(createdAt).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).replace(":", "h");
}

function StatusBadge({ status }: { status: string }) {
  if (status === "expired") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
        ❌ Échouée
      </span>
    );
  }
  if (status === "pending" || status === "generating") {
    return (
      <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-400">
        ⏳ Génération en cours…
      </span>
    );
  }
  if (status === "ready_to_review") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 px-2.5 py-1 text-xs font-semibold text-yellow-400">
        👁️ En attente de validation
      </span>
    );
  }
  if (status === "publishing") {
    return (
      <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-400">
        📤 Publication en cours…
      </span>
    );
  }
  if (status === "published") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-2.5 py-1 text-xs font-semibold text-brand-teal">
        ✅ Publiée
      </span>
    );
  }
  if (status === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs font-semibold text-ink-faint">
        🚫 Annulée
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
        ❌ Erreur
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
        setActionError(data.error ?? "Erreur lors de la publication.");
      } else {
        onRefresh();
      }
    } catch {
      setActionError("Erreur réseau.");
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
        setActionError(data.error ?? "Erreur lors de la suppression.");
      } else {
        onRefresh();
      }
    } catch {
      setActionError("Erreur réseau.");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-primary">
            Vidéo TikTok · {formatVideoTitle(video.createdAt)}
          </p>
          {video.prompt && (
            <p className="mt-0.5 truncate text-xs text-ink-faint" title={video.prompt}>
              {getPromptPreview(video.prompt)}
            </p>
          )}
        </div>
        <StatusBadge status={effectiveStatus} />
      </div>

      {isExpired && (
        <p className="text-xs text-red-400">La génération a expiré.</p>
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
              placeholder="#MonHashtag #Viral #FYP"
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
              {publishing ? "Publication…" : "🚀 Publier"}
            </button>
            <button
              onClick={handleCancel}
              disabled={publishing || cancelling}
              className="flex-1 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-400 transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {cancelling ? "Suppression…" : "🗑️ Supprimer"}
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
        Chargement…
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center">
        <p className="text-ink-muted text-sm">Aucune vidéo pour l&apos;instant.</p>
        <p className="mt-1 text-xs text-ink-faint">
          Génère ta première vidéo depuis la page d&apos;accueil.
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
