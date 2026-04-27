"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Schedule = {
  id: string;
  prompt: string;
  frequency: string;
  time: string;
  timezone: string;
  active: boolean;
  previewMode: boolean;
  duration: number;
  style: string | null;
  tone: string | null;
  language: string;
  customHashtags: string | null;
  lastRunAt: string | null;
  nextRunAt: string;
  createdAt: string;
};

const FREQUENCY_LABELS: Record<string, string> = {
  daily: "Tous les jours",
  every_2_days: "Tous les 2 jours",
  every_3_days: "Tous les 3 jours",
  weekly: "Toutes les semaines",
};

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

function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "à l'instant";
  if (mins < 60) return `il y a ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `il y a ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `il y a ${days}j`;
}

function formatNextRun(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.ceil(diffMs / 60000);
  if (diffMins <= 0) return "imminent";
  if (diffMins < 60) return `dans ${diffMins} min`;
  const hrs = Math.floor(diffMins / 60);
  if (hrs < 24) return `dans ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return `demain à ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  return `dans ${days}j à ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

const selectClass =
  "w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20";

type CreateFormData = {
  prompt: string;
  frequency: string;
  time: string;
  duration: string;
  style: string;
  tone: string;
  language: string;
  hashtags: string;
  previewMode: boolean;
};

const defaultForm: CreateFormData = {
  prompt: "",
  frequency: "daily",
  time: "19:00",
  duration: "8",
  style: "",
  tone: "",
  language: "fr",
  hashtags: "",
  previewMode: false,
};

function CreateForm({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState<CreateFormData>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof CreateFormData>(key: K, value: CreateFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const customHashtags = form.hashtags.trim().split(/\s+/).filter(Boolean);
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: form.prompt.trim(),
          frequency: form.frequency,
          time: form.time,
          previewMode: form.previewMode,
          duration: Number(form.duration),
          style: form.style || null,
          tone: form.tone || null,
          language: form.language,
          customHashtags,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Erreur"); return; }
      setForm(defaultForm);
      onCreated();
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <h2 className="font-display text-sm font-bold text-ink-primary">Nouvelle planification</h2>

      <div>
        <label className="mb-1 block text-xs text-ink-faint">Prompt</label>
        <textarea
          value={form.prompt}
          onChange={(e) => set("prompt", e.target.value)}
          rows={3}
          placeholder="Décris ta vidéo..."
          className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none resize-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs text-ink-faint">Fréquence</label>
          <select value={form.frequency} onChange={(e) => set("frequency", e.target.value)} className={selectClass}>
            {Object.entries(FREQUENCY_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink-faint">Heure</label>
          <input
            type="time"
            value={form.time}
            onChange={(e) => set("time", e.target.value)}
            className={selectClass}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink-faint">Durée</label>
          <select value={form.duration} onChange={(e) => set("duration", e.target.value)} className={selectClass}>
            <option value="4">4s</option>
            <option value="6">6s</option>
            <option value="8">8s</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink-faint">Langue</label>
          <select value={form.language} onChange={(e) => set("language", e.target.value)} className={selectClass}>
            {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs text-ink-faint">Style</label>
          <select value={form.style} onChange={(e) => set("style", e.target.value)} className={selectClass}>
            {STYLES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink-faint">Ton</label>
          <select value={form.tone} onChange={(e) => set("tone", e.target.value)} className={selectClass}>
            {TONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-ink-faint">Hashtags</label>
        <input
          type="text"
          value={form.hashtags}
          onChange={(e) => set("hashtags", e.target.value)}
          placeholder="#MonHashtag #Viral #FYP"
          className={selectClass}
        />
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border px-4 py-3">
        <div>
          <span className="text-xs font-semibold text-ink-primary">👁️ Prévisualiser avant de poster</span>
          <p className="mt-0.5 text-xs text-ink-faint">Valider chaque vidéo avant publication</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={form.previewMode}
          onClick={() => set("previewMode", !form.previewMode)}
          className={`relative ml-4 h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${form.previewMode ? "bg-accent" : "bg-border"}`}
        >
          <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${form.previewMode ? "translate-x-5" : "translate-x-0"}`} />
        </button>
      </label>

      {error && <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={loading || !form.prompt.trim()}
        className="w-full rounded-xl bg-accent px-4 py-3 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Création…" : "Créer la planification"}
      </button>
    </form>
  );
}

function scheduleToEditForm(s: Schedule): CreateFormData {
  let hashtags = "";
  if (s.customHashtags) {
    try { hashtags = (JSON.parse(s.customHashtags) as string[]).join(" "); } catch { hashtags = ""; }
  }
  return {
    prompt: s.prompt,
    frequency: s.frequency,
    time: s.time,
    duration: String(s.duration),
    style: s.style ?? "",
    tone: s.tone ?? "",
    language: s.language,
    hashtags,
    previewMode: s.previewMode,
  };
}

function ScheduleCard({ schedule, onRefresh }: { schedule: Schedule; onRefresh: () => void }) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<CreateFormData>(() => scheduleToEditForm(schedule));
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  function setEdit<K extends keyof CreateFormData>(key: K, value: CreateFormData[K]) {
    setEditForm((f) => ({ ...f, [key]: value }));
  }

  async function handleToggle() {
    setToggling(true);
    try {
      await fetch(`/api/schedules/${schedule.id}/toggle`, { method: "POST" });
      onRefresh();
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Supprimer cette planification ?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/schedules/${schedule.id}`, { method: "DELETE" });
      onRefresh();
    } finally {
      setDeleting(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setEditError(null);
    try {
      const customHashtags = editForm.hashtags.trim().split(/\s+/).filter(Boolean);
      const res = await fetch(`/api/schedules/${schedule.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: editForm.prompt.trim(),
          frequency: editForm.frequency,
          time: editForm.time,
          previewMode: editForm.previewMode,
          duration: Number(editForm.duration),
          style: editForm.style || null,
          tone: editForm.tone || null,
          language: editForm.language,
          customHashtags,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setEditError(data.error ?? "Erreur"); return; }
      setEditing(false);
      onRefresh();
    } catch {
      setEditError("Erreur réseau.");
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <div className="rounded-2xl border border-accent/30 bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-ink-primary">Modifier la planification</h3>
        </div>

        <div>
          <label className="mb-1 block text-xs text-ink-faint">Prompt</label>
          <textarea
            value={editForm.prompt}
            onChange={(e) => setEdit("prompt", e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none resize-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Fréquence</label>
            <select value={editForm.frequency} onChange={(e) => setEdit("frequency", e.target.value)} className={selectClass}>
              {Object.entries(FREQUENCY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Heure</label>
            <input type="time" value={editForm.time} onChange={(e) => setEdit("time", e.target.value)} className={selectClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Durée</label>
            <select value={editForm.duration} onChange={(e) => setEdit("duration", e.target.value)} className={selectClass}>
              <option value="4">4s</option>
              <option value="6">6s</option>
              <option value="8">8s</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Langue</label>
            <select value={editForm.language} onChange={(e) => setEdit("language", e.target.value)} className={selectClass}>
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Style</label>
            <select value={editForm.style} onChange={(e) => setEdit("style", e.target.value)} className={selectClass}>
              {STYLES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-faint">Ton</label>
            <select value={editForm.tone} onChange={(e) => setEdit("tone", e.target.value)} className={selectClass}>
              {TONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-ink-faint">Hashtags</label>
          <input type="text" value={editForm.hashtags} onChange={(e) => setEdit("hashtags", e.target.value)} placeholder="#MonHashtag #Viral" className={selectClass} />
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border px-4 py-3">
          <div>
            <span className="text-xs font-semibold text-ink-primary">👁️ Prévisualiser avant de poster</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={editForm.previewMode}
            onClick={() => setEdit("previewMode", !editForm.previewMode)}
            className={`relative ml-4 h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${editForm.previewMode ? "bg-accent" : "bg-border"}`}
          >
            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${editForm.previewMode ? "translate-x-5" : "translate-x-0"}`} />
          </button>
        </label>

        {editError && <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">{editError}</p>}

        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving || !editForm.prompt.trim()}
            className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Sauvegarde…" : "💾 Sauvegarder"}
          </button>
          <button
            onClick={() => { setEditing(false); setEditForm(scheduleToEditForm(schedule)); setEditError(null); }}
            disabled={saving}
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary disabled:opacity-50"
          >
            Annuler
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border bg-surface p-5 space-y-3 transition-opacity ${schedule.active ? "border-border" : "border-border/40 opacity-60"}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-primary line-clamp-2 flex-1">{schedule.prompt}</p>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${schedule.active ? "bg-brand-teal/10 text-brand-teal" : "bg-white/5 text-ink-faint"}`}>
            {schedule.active ? "● Actif" : "○ Inactif"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        <span>🔄 {FREQUENCY_LABELS[schedule.frequency] ?? schedule.frequency}</span>
        <span>🕐 {schedule.time}</span>
        {schedule.duration && <span>⏱ {schedule.duration}s</span>}
        {schedule.previewMode && <span>👁️ Prévisualisation</span>}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink-faint">
        <span>Dernière : {schedule.lastRunAt ? formatRelative(schedule.lastRunAt) : "Jamais exécuté"}</span>
        <span>Prochaine : {formatNextRun(schedule.nextRunAt)}</span>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => { setEditForm(scheduleToEditForm(schedule)); setEditing(true); }}
          className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary"
        >
          ✏️ Modifier
        </button>
        <button
          onClick={handleToggle}
          disabled={toggling}
          className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary disabled:opacity-50"
        >
          {toggling ? "…" : schedule.active ? "Désactiver" : "Activer"}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {deleting ? "…" : "Supprimer"}
        </button>
      </div>
    </div>
  );
}

export default function ScheduleList() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchSchedules = useCallback(async () => {
    try {
      const res = await fetch("/api/schedules");
      if (!res.ok) return;
      const data = await res.json();
      setSchedules(data.schedules ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(fetchSchedules, 30_000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchSchedules]);

  if (loading) {
    return <div className="flex items-center justify-center py-24 text-sm text-ink-faint">Chargement…</div>;
  }

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full rounded-2xl border border-dashed border-border py-4 text-xs font-semibold text-ink-muted transition-colors hover:border-accent/50 hover:text-accent"
        >
          + Nouvelle planification
        </button>
      )}

      {showForm && (
        <CreateForm
          onCreated={() => {
            setShowForm(false);
            fetchSchedules();
          }}
        />
      )}

      {schedules.length === 0 && !showForm && (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="text-sm text-ink-muted">Aucune planification.</p>
          <p className="mt-1 text-xs text-ink-faint">Crée ta première planification pour poster automatiquement.</p>
        </div>
      )}

      {schedules.map((s) => (
        <ScheduleCard key={s.id} schedule={s} onRefresh={fetchSchedules} />
      ))}
    </div>
  );
}
