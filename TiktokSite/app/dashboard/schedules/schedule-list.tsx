"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import { useLang } from "@/components/language-provider";
import type { Lang } from "@/lib/i18n";

type ProfileOption = {
  id: string;
  name: string;
  avatarUrl: string | null;
};

function getInitials(name: string): string {
  return (
    name.split(" ").slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase() || "P"
  );
}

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

const T = {
  fr: {
    frequencies: {
      daily: "Tous les jours",
      every_2_days: "Tous les 2 jours",
      every_3_days: "Tous les 3 jours",
      weekly: "Toutes les semaines",
    } as Record<string, string>,
    justNow: "à l'instant",
    minsAgo: (n: number) => `il y a ${n} min`,
    hrsAgo: (n: number) => `il y a ${n}h`,
    daysAgo: (n: number) => `il y a ${n}j`,
    imminent: "imminent",
    inMins: (n: number) => `dans ${n} min`,
    inHrs: (n: number) => `dans ${n}h`,
    tomorrowAt: (time: string) => `demain à ${time}`,
    inDaysAt: (n: number, time: string) => `dans ${n}j à ${time}`,
    timeLocale: "fr-FR",
    profileLabel: "Profil IA (optionnel)",
    noProfile: "— Aucun profil —",
    error: "Erreur",
    networkError: "Erreur réseau.",
    newSchedule: "Nouvelle planification",
    promptPlaceholder: "Décris ta vidéo...",
    frequency: "Fréquence",
    time: "Heure",
    duration: "Durée",
    hashtagsPlaceholder: "#MonHashtag #Viral #FYP",
    preview: "👁️ Prévisualiser avant de poster",
    previewSub: "Valider chaque vidéo avant publication",
    creating: "Création…",
    create: "Créer la planification",
    confirmDelete: "Supprimer cette planification ?",
    editTitle: "Modifier la planification",
    saving: "Sauvegarde…",
    save: "💾 Sauvegarder",
    cancel: "Annuler",
    active: "● Actif",
    inactive: "○ Inactif",
    previewBadge: "👁️ Prévisualisation",
    last: "Dernière : ",
    never: "Jamais exécuté",
    next: "Prochaine : ",
    edit: "✏️ Modifier",
    deactivate: "Désactiver",
    activate: "Activer",
    delete: "Supprimer",
    loading: "Chargement…",
    addNew: "+ Nouvelle planification",
    empty: "Aucune planification.",
    emptySub: "Crée ta première planification pour poster automatiquement.",
  },
  en: {
    frequencies: {
      daily: "Every day",
      every_2_days: "Every 2 days",
      every_3_days: "Every 3 days",
      weekly: "Every week",
    } as Record<string, string>,
    justNow: "just now",
    minsAgo: (n: number) => `${n} min ago`,
    hrsAgo: (n: number) => `${n}h ago`,
    daysAgo: (n: number) => `${n}d ago`,
    imminent: "any moment now",
    inMins: (n: number) => `in ${n} min`,
    inHrs: (n: number) => `in ${n}h`,
    tomorrowAt: (time: string) => `tomorrow at ${time}`,
    inDaysAt: (n: number, time: string) => `in ${n}d at ${time}`,
    timeLocale: "en-GB",
    profileLabel: "AI profile (optional)",
    noProfile: "— No profile —",
    error: "Error",
    networkError: "Network error.",
    newSchedule: "New schedule",
    promptPlaceholder: "Describe your video...",
    frequency: "Frequency",
    time: "Time",
    duration: "Length",
    hashtagsPlaceholder: "#MyHashtag #Viral #FYP",
    preview: "👁️ Preview before posting",
    previewSub: "Approve each video before it's posted",
    creating: "Creating…",
    create: "Create schedule",
    confirmDelete: "Delete this schedule?",
    editTitle: "Edit schedule",
    saving: "Saving…",
    save: "💾 Save",
    cancel: "Cancel",
    active: "● Active",
    inactive: "○ Inactive",
    previewBadge: "👁️ Preview",
    last: "Last: ",
    never: "Never run",
    next: "Next: ",
    edit: "✏️ Edit",
    deactivate: "Pause",
    activate: "Resume",
    delete: "Delete",
    loading: "Loading…",
    addNew: "+ New schedule",
    empty: "No schedules yet.",
    emptySub: "Create your first schedule to post automatically.",
  },
};

function useT() {
  const { lang } = useLang();
  return { lang, t: T[lang] };
}

function formatRelative(dateStr: string, lang: Lang): string {
  const t = T[lang];
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t.justNow;
  if (mins < 60) return t.minsAgo(mins);
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t.hrsAgo(hrs);
  const days = Math.floor(hrs / 24);
  return t.daysAgo(days);
}

function formatNextRun(dateStr: string, lang: Lang): string {
  const t = T[lang];
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.ceil(diffMs / 60000);
  if (diffMins <= 0) return t.imminent;
  if (diffMins < 60) return t.inMins(diffMins);
  const hrs = Math.floor(diffMins / 60);
  if (hrs < 24) return t.inHrs(hrs);
  const days = Math.floor(hrs / 24);
  const time = date.toLocaleTimeString(t.timeLocale, { hour: "2-digit", minute: "2-digit" });
  if (days === 1) return t.tomorrowAt(time);
  return t.inDaysAt(days, time);
}

const selectClass =
  "w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20";

type CreateFormData = {
  prompt: string;
  frequency: string;
  time: string;
  duration: string;
  hashtags: string;
  previewMode: boolean;
  creativeProfileId: string;
};

const defaultForm: CreateFormData = {
  prompt: "",
  frequency: "daily",
  time: "19:00",
  duration: "8",
  hashtags: "",
  previewMode: false,
  creativeProfileId: "",
};

function ProfileSelect({
  profiles,
  value,
  onChange,
}: {
  profiles: ProfileOption[];
  value: string;
  onChange: (id: string) => void;
}) {
  const { t } = useT();
  if (profiles.length === 0) return null;
  return (
    <div>
      <label className="mb-1 block text-xs text-ink-faint">{t.profileLabel}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        <option value="">{t.noProfile}</option>
        {profiles.map((p) => (
          <option key={p.id} value={p.id}>
            {getInitials(p.name)} {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function CreateForm({ onCreated, profiles }: { onCreated: () => void; profiles: ProfileOption[] }) {
  const [form, setForm] = useState<CreateFormData>(defaultForm);
  const { lang, t } = useT();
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
          style: null,
          tone: null,
          language: lang,
          customHashtags,
          creativeProfileId: form.creativeProfileId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? t.error); return; }
      setForm(defaultForm);
      onCreated();
    } catch {
      setError(t.networkError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <h2 className="font-display text-sm font-bold text-ink-primary">{t.newSchedule}</h2>

      <div>
        <label className="mb-1 block text-xs text-ink-faint">Prompt</label>
        <textarea
          value={form.prompt}
          onChange={(e) => set("prompt", e.target.value)}
          rows={3}
          placeholder={t.promptPlaceholder}
          className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs text-ink-primary placeholder:text-ink-faint outline-none resize-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-xs text-ink-faint">{t.frequency}</label>
          <select value={form.frequency} onChange={(e) => set("frequency", e.target.value)} className={selectClass}>
            {Object.entries(t.frequencies).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink-faint">{t.time}</label>
          <input
            type="time"
            value={form.time}
            onChange={(e) => set("time", e.target.value)}
            className={selectClass}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-ink-faint">{t.duration}</label>
          <select value={form.duration} onChange={(e) => set("duration", e.target.value)} className={selectClass}>
            <option value="4">4s</option>
            <option value="6">6s</option>
            <option value="8">8s</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs text-ink-faint">Hashtags</label>
        <input
          type="text"
          value={form.hashtags}
          onChange={(e) => set("hashtags", e.target.value)}
          placeholder={t.hashtagsPlaceholder}
          className={selectClass}
        />
      </div>

      <ProfileSelect profiles={profiles} value={form.creativeProfileId} onChange={(id) => set("creativeProfileId", id)} />

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border px-4 py-3">
        <div>
          <span className="text-xs font-semibold text-ink-primary">{t.preview}</span>
          <p className="mt-0.5 text-xs text-ink-faint">{t.previewSub}</p>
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
        {loading ? t.creating : t.create}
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
    hashtags,
    previewMode: s.previewMode,
    creativeProfileId: (s as Schedule & { creativeProfileId?: string | null }).creativeProfileId ?? "",
  };
}

function ScheduleCard({ schedule, onRefresh, profiles }: { schedule: Schedule; onRefresh: () => void; profiles: ProfileOption[] }) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<CreateFormData>(() => scheduleToEditForm(schedule));
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const { lang, t } = useT();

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
    if (!confirm(t.confirmDelete)) return;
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
          style: null,
          tone: null,
          language: schedule.language,
          customHashtags,
          creativeProfileId: editForm.creativeProfileId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setEditError(data.error ?? t.error); return; }
      setEditing(false);
      onRefresh();
    } catch {
      setEditError(t.networkError);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <div className="rounded-2xl border border-accent/30 bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-ink-primary">{t.editTitle}</h3>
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

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs text-ink-faint">{t.frequency}</label>
            <select value={editForm.frequency} onChange={(e) => setEdit("frequency", e.target.value)} className={selectClass}>
              {Object.entries(t.frequencies).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-faint">{t.time}</label>
            <input type="time" value={editForm.time} onChange={(e) => setEdit("time", e.target.value)} className={selectClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-faint">{t.duration}</label>
            <select value={editForm.duration} onChange={(e) => setEdit("duration", e.target.value)} className={selectClass}>
              <option value="4">4s</option>
              <option value="6">6s</option>
              <option value="8">8s</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-ink-faint">Hashtags</label>
          <input type="text" value={editForm.hashtags} onChange={(e) => setEdit("hashtags", e.target.value)} placeholder={t.hashtagsPlaceholder} className={selectClass} />
        </div>

        <ProfileSelect profiles={profiles} value={editForm.creativeProfileId} onChange={(id) => setEdit("creativeProfileId", id)} />

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border px-4 py-3">
          <div>
            <span className="text-xs font-semibold text-ink-primary">{t.preview}</span>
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
            {saving ? t.saving : t.save}
          </button>
          <button
            onClick={() => { setEditing(false); setEditForm(scheduleToEditForm(schedule)); setEditError(null); }}
            disabled={saving}
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary disabled:opacity-50"
          >
            {t.cancel}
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
            {schedule.active ? t.active : t.inactive}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        <span>🔄 {t.frequencies[schedule.frequency] ?? schedule.frequency}</span>
        <span>🕐 {schedule.time}</span>
        {schedule.duration && <span>⏱ {schedule.duration}s</span>}
        {schedule.previewMode && <span>{t.previewBadge}</span>}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink-faint">
        <span>{t.last}{schedule.lastRunAt ? formatRelative(schedule.lastRunAt, lang) : t.never}</span>
        <span>{t.next}{formatNextRun(schedule.nextRunAt, lang)}</span>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => { setEditForm(scheduleToEditForm(schedule)); setEditing(true); }}
          className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary"
        >
          {t.edit}
        </button>
        <button
          onClick={handleToggle}
          disabled={toggling}
          className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink-primary disabled:opacity-50"
        >
          {toggling ? "…" : schedule.active ? t.deactivate : t.activate}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {deleting ? "…" : t.delete}
        </button>
      </div>
    </div>
  );
}

export default function ScheduleList() {
  const { plan } = useSubscription();
  const isFree = plan === "free";
  const { t } = useT();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [profiles, setProfiles] = useState<ProfileOption[]>([]);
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
    if (isFree) return;
    fetch("/api/profiles")
      .then((r) => r.json())
      .then((d) => setProfiles(d.profiles ?? []))
      .catch(() => {});
  }, [isFree]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(fetchSchedules, 30_000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchSchedules]);

  if (loading) {
    return <div className="flex items-center justify-center py-24 text-sm text-ink-faint">{t.loading}</div>;
  }

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full rounded-2xl border border-dashed border-border py-4 text-xs font-semibold text-ink-muted transition-colors hover:border-accent/50 hover:text-accent"
        >
          {t.addNew}
        </button>
      )}

      {showForm && (
        <CreateForm
          profiles={profiles}
          onCreated={() => {
            setShowForm(false);
            fetchSchedules();
          }}
        />
      )}

      {schedules.length === 0 && !showForm && (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="text-sm text-ink-muted">{t.empty}</p>
          <p className="mt-1 text-xs text-ink-faint">{t.emptySub}</p>
        </div>
      )}

      {schedules.map((s) => (
        <ScheduleCard key={s.id} schedule={s} onRefresh={fetchSchedules} profiles={profiles} />
      ))}
    </div>
  );
}
