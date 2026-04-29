"use client";

import { Fragment } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GenerateForm from "./generate-form";
import OnboardingModal from "./onboarding-modal";
import { useSubscription } from "@/hooks/useSubscription";

const howItWorksSteps = [
  { num: 1, label: "Décris ton idée", desc: "Un chat qui danse, un burger géant..." },
  { num: 2, label: "L'IA crée ta vidéo", desc: "Script, voix, visuels... tout est généré." },
  { num: 3, label: "Publication auto", desc: "Ta vidéo est publiée sur TikTok, sans toi." },
  { num: 4, label: "Les vues arrivent", desc: "Plus de vues, plus d'engagement." },
];

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "En file", color: "text-ink-faint" },
  generating: { label: "🔄 En cours", color: "text-blue-400" },
  ready_to_review: { label: "👁️ À valider", color: "text-amber-400" },
  publishing: { label: "📤 Publication", color: "text-blue-400" },
  posted: { label: "✅ Publié", color: "text-brand-teal" },
  error: { label: "❌ Erreur", color: "text-red-400" },
  cancelled: { label: "🚫 Annulé", color: "text-ink-faint" },
};

const HERO_PARTICLES = [
  { top: "8%", left: "3%", size: 2, delay: "0s", dur: "4s" },
  { top: "20%", left: "11%", size: 3, delay: "1.5s", dur: "3.5s" },
  { top: "55%", left: "5%", size: 2, delay: "2.8s", dur: "4.5s" },
  { top: "78%", left: "17%", size: 1, delay: "0.8s", dur: "3s" },
  { top: "12%", left: "88%", size: 2, delay: "2s", dur: "4s" },
  { top: "44%", left: "94%", size: 3, delay: "0.4s", dur: "3.8s" },
  { top: "70%", left: "91%", size: 1, delay: "3.2s", dur: "4.2s" },
];

type VideoPreview = {
  id: string;
  prompt: string;
  status: string;
  createdAt: string;
};

type LandingPageProps = {
  tiktokConnected: boolean;
  isSignedIn: boolean;
  tiktokStatus?: string | null;
};

export default function LandingPage({
  tiktokConnected,
  isSignedIn,
  tiktokStatus,
}: LandingPageProps) {
  const router = useRouter();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(Boolean(tiktokStatus));
  const [recentVideos, setRecentVideos] = useState<VideoPreview[]>([]);
  const [billingAnnual, setBillingAnnual] = useState(false);
  const { plan: userPlan } = useSubscription();

  const DISABLED_BTN = "mt-8 w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white/30 cursor-default";

  function goCheckout(path: string) {
    if (!isSignedIn) {
      router.push(`/sign-in?redirect_url=${encodeURIComponent(path)}`);
    } else {
      router.push(path);
    }
  }

  useEffect(() => {
    if (!isSignedIn) return;
    const seen = localStorage.getItem("metatik_onboarding_seen");
    if (!seen) setShowOnboarding(true);
  }, [isSignedIn]);

  useEffect(() => {
    if (!tiktokStatus) return;
    const timer = setTimeout(() => setBannerVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [tiktokStatus]);

  useEffect(() => {
    if (!isSignedIn) return;
    fetch("/api/videos")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRecentVideos(data.slice(0, 4));
      })
      .catch(() => {});
  }, [isSignedIn]);

  function closeOnboarding() {
    setShowOnboarding(false);
    localStorage.setItem("metatik_onboarding_seen", "true");
  }

  const bannerConfig =
    tiktokStatus === "already_linked"
      ? {
          border: "border-brand-pink/40",
          bg: "bg-brand-pink/10",
          title: "⚠️ Compte TikTok déjà utilisé",
          titleColor: "text-brand-pink",
          body: "Ce compte TikTok est déjà lié à un autre compte MetaTik. Utilise un autre compte TikTok ou contacte le support.",
        }
      : tiktokStatus === "error"
      ? {
          border: "border-red-500/40",
          bg: "bg-red-500/10",
          title: "❌ Erreur de connexion TikTok",
          titleColor: "text-red-400",
          body: "La connexion à TikTok a échoué. Réessaie ou contacte le support si le problème persiste.",
        }
      : tiktokStatus === "success"
      ? {
          border: "border-brand-teal/40",
          bg: "bg-brand-teal/10",
          title: "🎵 TikTok connecté avec succès !",
          titleColor: "text-brand-teal",
          body: null,
        }
      : null;

  const bannerTop = isSignedIn ? "top-4" : "top-20";
  const ctaHref = isSignedIn ? "#generate" : "/sign-up";

  return (
    <main className="relative min-h-screen text-ink-primary">
      {/* ── TikTok status banner ── */}
      {bannerVisible && bannerConfig && (
        <div className={`fixed left-1/2 ${bannerTop} z-40 w-full max-w-lg -translate-x-1/2 px-4`}>
          <div
            className={`relative rounded-2xl border ${bannerConfig.border} ${bannerConfig.bg} px-5 py-4 shadow-lg backdrop-blur-sm`}
          >
            <button
              onClick={() => setBannerVisible(false)}
              className="absolute right-3 top-3 text-ink-faint transition-colors hover:text-ink-primary"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
            <p className={`pr-6 text-sm font-semibold ${bannerConfig.titleColor}`}>
              {bannerConfig.title}
            </p>
            {bannerConfig.body && (
              <p className="mt-1 text-xs text-ink-muted">{bannerConfig.body}</p>
            )}
          </div>
        </div>
      )}

      {/* ── HERO ── */}
      <section
        className={`relative overflow-hidden px-8 pb-16 md:px-16 ${
          isSignedIn ? "pt-10" : "min-h-[90vh] pt-32"
        }`}
      >
        {/* Particles */}
        {HERO_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="pointer-events-none absolute rounded-full bg-accent"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animation: `twinkle ${p.dur} ease-in-out ${p.delay} infinite`,
            }}
          />
        ))}

        <div className="mx-auto flex w-full max-w-6xl flex-col-reverse items-center gap-10 md:flex-row md:items-center md:gap-16">
          {/* LEFT — text */}
          <div className="w-full min-w-0 text-center md:flex-1 md:text-left">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent animate-pulse_soft">
              ⚡ IA à TikTok
            </div>

            {/* Title */}
            <h1
              className={`font-display font-extrabold leading-[1.1] ${
                isSignedIn ? "text-4xl md:text-6xl" : "text-5xl md:text-7xl"
              }`}
            >
              L&apos;IA CRÉE.
              <br />
              META<span className="italic text-accent">TIK</span>
              <br />
              PUBLIE<span className="text-accent">.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-ink-muted md:mx-0 md:text-lg">
              Décris ton idée, l&apos;IA crée la vidéo parfaite et la poste automatiquement sur
              TikTok.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                href={ctaHref}
                className="btn-glow rounded-xl bg-accent px-6 py-3 font-bold text-white transition-all hover:scale-[1.03] hover:opacity-90"
              >
                Commencer gratuitement ✦
              </Link>
              {isSignedIn && (
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition-all hover:bg-white/5"
                >
                  Voir mes vidéos →
                </Link>
              )}
            </div>

            {!isSignedIn && (
              <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-ink-muted md:justify-start">
                <span>✓ Gratuit pour commencer</span>
                <span>✓ Aucune CB requise</span>
                <span>✓ Publié en 3 minutes</span>
              </div>
            )}
          </div>

          {/* RIGHT — robot */}
          <div className="flex w-full flex-shrink-0 justify-center md:w-[45%]">
            <div className="relative">
              {/* Red dot decorations */}
              <span className="red-dot absolute right-6 top-4 z-10" />
              <span
                className="red-dot absolute bottom-16 left-2 z-10"
                style={{ transform: "scale(0.6)" }}
              />
              <span
                className="red-dot absolute right-12 top-1/3 z-10"
                style={{ transform: "scale(0.4)" }}
              />

              <Image
                src="/images/robot-hero.png"
                alt="Robot MetaTik"
                width={480}
                height={480}
                className={`animate-float h-auto w-full object-contain ${
                  isSignedIn ? "max-w-[220px] md:max-w-[300px]" : "max-w-[280px] md:max-w-[480px]"
                }`}
                style={{ filter: "drop-shadow(0 0 40px rgba(255,0,80,0.35))" }}
                priority
              />

              {/* Floating stats card */}
              <div
                className="absolute -bottom-2 -left-4 md:-left-10"
                style={{ transform: "rotate(-3deg)" }}
              >
                <div className="animate-fade-in-up rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                  <p className="whitespace-nowrap text-xs font-semibold text-ink-primary">
                    🔥 +12M vues générées
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-xs text-ink-muted">
                    ⚡ Vidéo en 3 min
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── GENERATE FORM (signed-in only) ── */}
      {isSignedIn && (
        <section id="generate" className="scroll-mt-8 px-8 pb-12 md:px-16">
          <div className="mx-auto max-w-5xl">
            <div className="card-glow rounded-2xl bg-surface p-6">
              <GenerateForm
                tiktokConnected={tiktokConnected}
                isSignedIn={isSignedIn}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── COMMENT ÇA MARCHE ── */}
      <section className="px-8 pb-20 md:px-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center font-display text-3xl font-bold md:text-4xl">
            <span className="text-accent">Comment</span> ça marche ?
          </h2>

          {/* Desktop: flex with arrows */}
          <div className="hidden items-start md:flex">
            {howItWorksSteps.map((step, i) => (
              <Fragment key={step.num}>
                <div className="card-glow flex-1 rounded-2xl bg-surface p-5">
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full border border-accent/30 bg-accent/20 text-sm font-bold text-accent">
                    {step.num}
                  </div>
                  <p className="font-bold text-ink-primary">{step.label}</p>
                  <p className="mt-1 text-xs text-ink-muted">{step.desc}</p>
                </div>
                {i < howItWorksSteps.length - 1 && (
                  <div className="shrink-0 px-3 pt-10 text-xl text-accent">→</div>
                )}
              </Fragment>
            ))}
          </div>

          {/* Mobile: 2x2 grid */}
          <div className="grid grid-cols-2 gap-4 md:hidden">
            {howItWorksSteps.map((step) => (
              <div key={step.num} className="card-glow rounded-2xl bg-surface p-4">
                <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full border border-accent/30 bg-accent/20 text-xs font-bold text-accent">
                  {step.num}
                </div>
                <p className="text-sm font-bold text-ink-primary">{step.label}</p>
                <p className="mt-1 text-xs text-ink-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RECENT VIDEOS (signed-in only) ── */}
      {isSignedIn && recentVideos.length > 0 && (
        <section className="px-8 pb-16 md:px-16">
          <div className="mx-auto max-w-5xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">✨ Mes vidéos</h2>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-accent transition-opacity hover:opacity-80"
              >
                Voir toutes mes vidéos →
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {recentVideos.map((video) => {
                const s = STATUS_CONFIG[video.status] ?? {
                  label: video.status,
                  color: "text-ink-muted",
                };
                return (
                  <Link
                    key={video.id}
                    href="/dashboard"
                    className="card-glow w-48 flex-shrink-0 rounded-2xl bg-surface p-4"
                  >
                    <p className="line-clamp-2 text-xs text-ink-primary">{video.prompt}</p>
                    <p className={`mt-2 text-xs font-semibold ${s.color}`}>{s.label}</p>
                    <p className="mt-1 text-xs text-ink-faint">
                      {new Date(video.createdAt).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PRICING ── */}
      <section id="pricing" className="px-8 pb-20 md:px-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-2 text-center font-display text-3xl font-bold md:text-4xl">
            Tarifs <span className="text-accent">simples</span>, sans surprise.
          </h2>
          <p className="mb-10 text-center text-sm text-ink-muted">
            Commence gratuitement, scale quand tu es prêt.
          </p>

          {/* Toggle */}
          <div className="mb-10 flex justify-center">
            <div className="flex items-center rounded-xl bg-surface-2 p-1">
              <button
                onClick={() => setBillingAnnual(false)}
                className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                  !billingAnnual ? "bg-accent text-white" : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                Mensuel
              </button>
              <button
                onClick={() => setBillingAnnual(true)}
                className={`flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                  billingAnnual ? "bg-accent text-white" : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                Annuel
                <span className="rounded-full bg-brand-teal/20 px-1.5 py-0.5 text-[10px] font-bold text-brand-teal">
                  2 mois offerts
                </span>
              </button>
            </div>
          </div>

          {/* Plan cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Free */}
            <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 card-glow">
              <p className="text-xs font-bold uppercase tracking-widest text-ink-faint">Free</p>
              <div className="mt-4">
                <span className="font-display text-4xl font-extrabold">0 €</span>
                <p className="mt-1 text-xs text-ink-faint">pour toujours</p>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>2 vidéos / mois</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Durée max : 4 secondes</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Publication automatique TikTok</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Accès au générateur IA</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Hashtags personnalisés</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#444]">✕</span>
                  <span className="text-ink-faint">Mode preview avant publication</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#444]">✕</span>
                  <span className="text-ink-faint">Planification automatique</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#444]">✕</span>
                  <span className="text-ink-faint">Profil créatif IA</span>
                </li>
              </ul>
              {isSignedIn ? (
                userPlan === "free" ? (
                  <button disabled className={DISABLED_BTN}>Forfait actuel</button>
                ) : (
                  <button disabled className={DISABLED_BTN}>Forfait inférieur</button>
                )
              ) : (
                <Link
                  href="/sign-up"
                  className="mt-8 block w-full rounded-xl border border-white/20 py-3 text-center text-sm font-semibold text-white transition-all hover:bg-white/5"
                >
                  Commencer gratuitement
                </Link>
              )}
            </div>

            {/* Pro — featured */}
            <div className="relative flex flex-col rounded-2xl border-2 border-accent bg-surface p-6 shadow-[0_0_30px_rgba(255,0,80,0.2)] md:scale-[1.03]">
              <span className="absolute right-4 top-4 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-white">
                Populaire
              </span>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">Pro ⭐</p>
              <div className="mt-4">
                {billingAnnual ? (
                  <>
                    <span className="font-display text-4xl font-extrabold">15,99 €</span>
                    <span className="ml-2 text-sm text-ink-faint line-through">19,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">Facturé 191,88 €/an</p>
                  </>
                ) : (
                  <>
                    <span className="font-display text-4xl font-extrabold">19,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">par mois</p>
                  </>
                )}
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>25 vidéos / mois</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Durée max : 8 secondes</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Tout ce qui est dans Free</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Planification automatique (3 schedules)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Profil créatif IA (mémoire)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Support email</span>
                </li>
              </ul>
              {isSignedIn && userPlan === "pro" ? (
                <button disabled className={DISABLED_BTN}>Forfait actuel</button>
              ) : isSignedIn && userPlan === "business" ? (
                <button disabled className={DISABLED_BTN}>Forfait inférieur</button>
              ) : (
                <button
                  onClick={() => goCheckout(`/checkout?plan=pro&billing=${billingAnnual ? "annual" : "monthly"}`)}
                  className="btn-glow mt-8 w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-all hover:scale-[1.02] hover:opacity-90"
                >
                  Choisir Pro
                </button>
              )}
            </div>

            {/* Business */}
            <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 card-glow">
              <p className="text-xs font-bold uppercase tracking-widest text-ink-faint">Business</p>
              <div className="mt-4">
                {billingAnnual ? (
                  <>
                    <span className="font-display text-4xl font-extrabold">39,99 €</span>
                    <span className="ml-2 text-sm text-ink-faint line-through">49,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">Facturé 479,88 €/an</p>
                  </>
                ) : (
                  <>
                    <span className="font-display text-4xl font-extrabold">49,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">par mois</p>
                  </>
                )}
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>80 vidéos / mois</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Durée max : 8 secondes</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Tout ce qui est dans Pro</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Planification illimitée</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Multi-comptes TikTok (jusqu&apos;à 3)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>Support prioritaire</span>
                </li>
              </ul>
              {isSignedIn && userPlan === "business" ? (
                <button disabled className={DISABLED_BTN}>Forfait actuel</button>
              ) : isSignedIn && userPlan === "pro" ? (
                <button
                  onClick={() => goCheckout(`/checkout?plan=business&billing=${billingAnnual ? "annual" : "monthly"}`)}
                  className="mt-8 w-full rounded-xl border border-white/20 py-3 text-sm font-semibold text-white transition-all hover:bg-white/5"
                >
                  Passer à Business
                </button>
              ) : (
                <button
                  onClick={() => goCheckout(`/checkout?plan=business&billing=${billingAnnual ? "annual" : "monthly"}`)}
                  className="mt-8 w-full rounded-xl border border-white/20 py-3 text-sm font-semibold text-white transition-all hover:bg-white/5"
                >
                  Choisir Business
                </button>
              )}
            </div>
          </div>

          {/* Packs divider */}
          <div className="my-14 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <p className="text-sm text-ink-faint">Ou achète des vidéos à l&apos;unité</p>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Packs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="card-glow rounded-2xl bg-white/[0.03] p-5 text-center">
              <p className="font-bold text-ink-primary">5 vidéos</p>
              <p className="mt-2 font-display text-3xl font-extrabold">4,99 €</p>
              <p className="mt-1 text-xs text-ink-faint">1,00 € / vidéo</p>
              <button
                onClick={() => goCheckout("/checkout?pack=5")}
                className="mt-4 w-full rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/5"
              >
                Acheter
              </button>
            </div>
            <div className="card-glow relative rounded-2xl bg-white/[0.03] p-5 text-center">
              <span className="absolute right-3 top-3 rounded-full bg-brand-teal/20 px-2 py-0.5 text-xs font-bold text-brand-teal">
                Le + populaire
              </span>
              <p className="font-bold text-ink-primary">15 vidéos</p>
              <p className="mt-2 font-display text-3xl font-extrabold">12,99 €</p>
              <p className="mt-1 text-xs text-ink-faint">0,87 € / vidéo</p>
              <button
                onClick={() => goCheckout("/checkout?pack=15")}
                className="mt-4 w-full rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/5"
              >
                Acheter
              </button>
            </div>
            <div className="card-glow relative rounded-2xl bg-white/[0.03] p-5 text-center">
              <span className="absolute right-3 top-3 rounded-full bg-brand-teal/20 px-2 py-0.5 text-xs font-bold text-brand-teal">
                Meilleur prix
              </span>
              <p className="font-bold text-ink-primary">50 vidéos</p>
              <p className="mt-2 font-display text-3xl font-extrabold">34,99 €</p>
              <p className="mt-1 text-xs text-ink-faint">0,70 € / vidéo</p>
              <button
                onClick={() => goCheckout("/checkout?pack=50")}
                className="mt-4 w-full rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/5"
              >
                Acheter
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA (signed-out only) ── */}
      {!isSignedIn && (
        <section className="px-8 pb-32 md:px-16">
          <div className="mx-auto max-w-2xl">
            <div className="card-glow rounded-2xl bg-surface p-10 text-center">
              <h2 className="font-display text-2xl font-bold md:text-3xl">
                Prêt à automatiser ton TikTok ?
              </h2>
              <p className="mt-3 text-ink-muted">
                Rejoins des créateurs qui postent sans effort, chaque jour.
              </p>
              <Link
                href="/sign-up"
                className="btn-glow mt-6 inline-block rounded-xl bg-accent px-8 py-4 font-bold text-white transition-opacity hover:opacity-90"
              >
                Créer ma première vidéo
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── FOOTER ── */}
      <footer className="border-t border-border px-6 py-8 text-center text-xs text-ink-muted">
        <p>MetaTik © 2026</p>
        <div className="mt-2 flex justify-center gap-4">
          <Link href="/terms" className="transition-colors hover:text-ink-primary">
            Terms
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-ink-primary">
            Privacy
          </Link>
        </div>
      </footer>

      <OnboardingModal open={showOnboarding} onClose={closeOnboarding} />
    </main>
  );
}
