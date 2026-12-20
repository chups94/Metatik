"use client";

import { useRef, useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { useLang } from "@/components/language-provider";

const T = {
  fr: {
    defaultName: "Mon profil",
    tooBig: "Image trop lourde (max 700KB).",
    descRequired: "La description est requise.",
    error: "Erreur",
    networkError: "Erreur réseau.",
    newProfile: "Nouveau profil",
    editProfile: "Modifier le profil",
    changeAvatar: "Changer l'avatar",
    addAvatar: "Ajouter un avatar",
    remove: "Supprimer",
    name: "Nom du profil",
    descLabel: "Décris ton personnage / univers / style visuel",
    descPlaceholder: "Ex: Un chat roux astronaute dans un univers cartoon coloré, toujours en train de flotter dans l'espace",
    saving: "Sauvegarde…",
    create: "Créer",
    save: "Sauvegarder",
    cancel: "Annuler",
    confirmDelete: "Supprimer ce profil ?",
    profiles: "profils",
    emptyTitle: "Crée ton premier profil créatif",
    emptySub: "Décris ton univers pour que l'IA personnalise tes vidéos",
    edit: "Modifier",
  },
  en: {
    defaultName: "My profile",
    tooBig: "Image too large (max 700KB).",
    descRequired: "A description is required.",
    error: "Error",
    networkError: "Network error.",
    newProfile: "New profile",
    editProfile: "Edit profile",
    changeAvatar: "Change avatar",
    addAvatar: "Add an avatar",
    remove: "Remove",
    name: "Profile name",
    descLabel: "Describe your character / universe / visual style",
    descPlaceholder: "E.g. A ginger astronaut cat in a colourful cartoon world, always floating in space",
    saving: "Saving…",
    create: "Create",
    save: "Save",
    cancel: "Cancel",
    confirmDelete: "Delete this profile?",
    profiles: "profiles",
    emptyTitle: "Create your first creative profile",
    emptySub: "Describe your universe so the AI can personalize your videos",
    edit: "Edit",
  },
};

type Profile = {
  id: string;
  name: string;
  description: string;
  avatarUrl: string | null;
  style: string | null;
  tone: string | null;
  language: string;
};

type ModalState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; profile: Profile };

const MAX_PROFILES = 5;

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

function AvatarCircle({
  avatarUrl,
  name,
  size = 48,
}: {
  avatarUrl: string | null;
  name: string;
  size?: number;
}) {
  if (avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={avatarUrl}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-full object-cover flex-shrink-0"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="flex flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm font-bold text-accent"
    >
      {getInitials(name)}
    </div>
  );
}

function ProfileModal({
  mode,
  profile,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit";
  profile?: Profile;
  onClose: () => void;
  onSaved: (p: Profile) => void;
}) {
  const t = T[useLang().lang];
  const [name, setName] = useState(profile?.name ?? t.defaultName);
  const [description, setDescription] = useState(profile?.description ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatarUrl ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 700_000) {
      setError(t.tooBig);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) {
      setError(t.descRequired);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const url = mode === "create" ? "/api/profiles" : `/api/profiles/${profile!.id}`;
      const method = mode === "create" ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim(), avatarUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? t.error);
        return;
      }
      onSaved(data.profile);
    } catch {
      setError(t.networkError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)" }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-primary">
            {mode === "create" ? t.newProfile : t.editProfile}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-ink-muted hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <AvatarCircle avatarUrl={avatarUrl} name={name} size={56} />
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink-primary"
              >
                {avatarUrl ? t.changeAvatar : t.addAvatar}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl(null)}
                  className="ml-2 text-xs text-red-400 hover:text-red-300"
                >
                  {t.remove}
                </button>
              )}
              <p className="mt-0.5 text-xs text-ink-faint">JPG/PNG max 700KB</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFile}
              />
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-muted">
              {t.name}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              placeholder={t.defaultName}
              className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/20"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-muted">
              {t.descLabel}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.descPlaceholder}
              maxLength={500}
              rows={4}
              className="w-full resize-none rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-ink-primary placeholder:text-ink-faint outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/20"
            />
            <p className="mt-1 text-right text-xs text-ink-faint">{description.length}/500</p>
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="btn-shadow flex-1 rounded-xl bg-accent py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? t.saving : mode === "create" ? t.create : t.save}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-ink-muted hover:text-ink-primary disabled:opacity-50"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProfilesManager({
  initialProfiles,
}: {
  initialProfiles: Profile[];
}) {
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const t = T[useLang().lang];

  function handleSaved(saved: Profile) {
    setProfiles((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [...prev, saved];
    });
    setModal({ mode: "closed" });
  }

  async function handleDelete(id: string) {
    if (!confirm(t.confirmDelete)) return;
    setDeletingId(id);
    try {
      await fetch(`/api/profiles/${id}`, { method: "DELETE" });
      setProfiles((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setDeletingId(null);
    }
  }

  const canCreate = profiles.length < MAX_PROFILES;

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink-muted">
          <span className="font-semibold text-ink-primary">{profiles.length}</span>
          <span className="text-ink-faint">/{MAX_PROFILES} {t.profiles}</span>
        </p>
        {canCreate && (
          <button
            onClick={() => setModal({ mode: "create" })}
            className="btn-shadow flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.newProfile}
          </button>
        )}
      </div>

      {profiles.length === 0 && (
        <div
          className="cursor-pointer rounded-2xl border border-dashed border-border p-10 text-center transition-colors hover:border-accent/40"
          onClick={() => setModal({ mode: "create" })}
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
            <Plus className="h-5 w-5 text-accent" />
          </div>
          <p className="text-sm font-semibold text-ink-primary">{t.emptyTitle}</p>
          <p className="mt-1 text-xs text-ink-faint">
            {t.emptySub}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {profiles.map((profile) => (
          <div key={profile.id} className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <AvatarCircle avatarUrl={profile.avatarUrl} name={profile.name} size={40} />
                <span className="truncate text-sm font-bold text-ink-primary">{profile.name}</span>
              </div>
              <div className="flex flex-shrink-0 gap-1">
                <button
                  onClick={() => setModal({ mode: "edit", profile })}
                  className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/5 hover:text-ink-primary"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(profile.id)}
                  disabled={deletingId === profile.id}
                  className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="line-clamp-3 text-xs text-ink-muted">{profile.description}</p>
          </div>
        ))}

        {profiles.length > 0 && canCreate && (
          <button
            onClick={() => setModal({ mode: "create" })}
            className="flex items-center justify-center rounded-2xl border border-dashed border-border p-5 text-xs font-semibold text-ink-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t.newProfile}
          </button>
        )}
      </div>

      {modal.mode !== "closed" && (
        <ProfileModal
          mode={modal.mode}
          profile={modal.mode === "edit" ? modal.profile : undefined}
          onClose={() => setModal({ mode: "closed" })}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
