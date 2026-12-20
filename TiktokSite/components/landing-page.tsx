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
import { useLang } from "./language-provider";

const STATUS_COLORS: Record<string, string> = {
  pending: "text-ink-faint",
  generating: "text-blue-400",
  ready_to_review: "text-amber-400",
  publishing: "text-blue-400",
  posted: "text-brand-teal",
  error: "text-red-400",
  cancelled: "text-ink-faint",
};

const T = {
  fr: {
    steps: [
      { num: 1, label: "Décris ton idée", desc: "Un chat qui danse, un burger géant..." },
      { num: 2, label: "L'IA crée ta vidéo", desc: "Script, voix, visuels... tout est généré." },
      { num: 3, label: "Publication auto", desc: "Ta vidéo est publiée sur TikTok, sans toi." },
      { num: 4, label: "Les vues arrivent", desc: "Plus de vues, plus d'engagement." },
    ],
    status: {
      pending: "En file",
      generating: "🔄 En cours",
      ready_to_review: "👁️ À valider",
      publishing: "📤 Publication",
      posted: "✅ Publié",
      error: "❌ Erreur",
      cancelled: "🚫 Annulé",
    } as Record<string, string>,
    alreadyLinkedTitle: "⚠️ Compte TikTok déjà utilisé",
    alreadyLinkedBody: "Ce compte TikTok est déjà lié à un autre compte MetaTik. Utilise un autre compte TikTok ou contacte le support.",
    errorTitle: "❌ Erreur de connexion TikTok",
    errorBody: "La connexion à TikTok a échoué. Réessaie ou contacte le support si le problème persiste.",
    successTitle: "🎵 TikTok connecté avec succès !",
    close: "Fermer",
    badge: "⚡ IA à TikTok",
    heroLine1: "L'IA CRÉE.",
    heroLine3: "PUBLIE",
    heroSub: "Décris ton idée, l'IA crée la vidéo parfaite et la poste automatiquement sur TikTok.",
    ctaStart: "Commencer gratuitement ✦",
    ctaVideos: "Voir mes vidéos →",
    perk1: "✓ Gratuit pour commencer",
    perk2: "✓ Aucune CB requise",
    perk3: "✓ Publié en 3 minutes",
    robotAlt: "Robot MetaTik",
    statViews: "🔥 +12M vues générées",
    statSpeed: "⚡ Vidéo en 3 min",
    howA: "Comment",
    howB: " ça marche ?",
    myVideos: "✨ Mes vidéos",
    allVideos: "Voir toutes mes vidéos →",
    dateLocale: "fr-FR",
    pricingA: "Tarifs ",
    pricingB: "simples",
    pricingC: ", sans surprise.",
    pricingSub: "Commence gratuitement, scale quand tu es prêt.",
    monthly: "Mensuel",
    annual: "Annuel",
    twoMonths: "2 mois offerts",
    forever: "pour toujours",
    perMonth: "par mois",
    billedYear: (p: string) => `Facturé ${p}/an`,
    videosMonth: (n: number) => `${n} vidéos / mois`,
    maxDuration: (s: number) => `Durée max : ${s} secondes`,
    autoPost: "Publication automatique TikTok",
    generatorAccess: "Accès au générateur IA",
    customHashtags: "Hashtags personnalisés",
    previewMode: "Mode preview avant publication",
    autoSchedule: "Planification automatique",
    creativeProfile: "Profil créatif IA",
    currentPlan: "Forfait actuel",
    lowerPlan: "Forfait inférieur",
    startFree: "Commencer gratuitement",
    popular: "Populaire",
    allFree: "Tout ce qui est dans Free",
    proSchedule: "Planification automatique (3 schedules)",
    proProfile: "Profil créatif IA (mémoire)",
    emailSupport: "Support email",
    choosePro: "Choisir Pro",
    allPro: "Tout ce qui est dans Pro",
    unlimitedSchedule: "Planification illimitée",
    multiAccounts: "Multi-comptes TikTok (jusqu'à 3)",
    prioritySupport: "Support prioritaire",
    upgradeBusiness: "Passer à Business",
    chooseBusiness: "Choisir Business",
    packsDivider: "Ou achète des vidéos à l'unité",
    nVideos: (n: number) => `${n} vidéos`,
    perVideo: (p: string) => `${p} / vidéo`,
    buy: "Acheter",
    mostPopular: "Le + populaire",
    bestPrice: "Meilleur prix",
    finalTitle: "Prêt à automatiser ton TikTok ?",
    finalSub: "Rejoins des créateurs qui postent sans effort, chaque jour.",
    finalCta: "Créer ma première vidéo",
    terms: "Conditions",
    privacy: "Confidentialité",
  },
  en: {
    steps: [
      { num: 1, label: "Describe your idea", desc: "A dancing cat, a giant burger..." },
      { num: 2, label: "AI creates your video", desc: "Script, voice, visuals... everything is generated." },
      { num: 3, label: "Auto posting", desc: "Your video goes live on TikTok, without you." },
      { num: 4, label: "The views roll in", desc: "More views, more engagement." },
    ],
    status: {
      pending: "Queued",
      generating: "🔄 In progress",
      ready_to_review: "👁️ To review",
      publishing: "📤 Posting",
      posted: "✅ Posted",
      error: "❌ Error",
      cancelled: "🚫 Cancelled",
    } as Record<string, string>,
    alreadyLinkedTitle: "⚠️ TikTok account already in use",
    alreadyLinkedBody: "This TikTok account is already linked to another MetaTik account. Use a different TikTok account or contact support.",
    errorTitle: "❌ TikTok connection error",
    errorBody: "Connecting to TikTok failed. Try again or contact support if the problem persists.",
    successTitle: "🎵 TikTok connected successfully!",
    close: "Close",
    badge: "⚡ AI to TikTok",
    heroLine1: "AI CREATES.",
    heroLine3: "POSTS",
    heroSub: "Describe your idea, AI creates the perfect video and posts it to TikTok automatically.",
    ctaStart: "Get started for free ✦",
    ctaVideos: "See my videos →",
    perk1: "✓ Free to start",
    perk2: "✓ No credit card required",
    perk3: "✓ Posted in 3 minutes",
    robotAlt: "MetaTik robot",
    statViews: "🔥 12M+ views generated",
    statSpeed: "⚡ Video in 3 min",
    howA: "How",
    howB: " does it work?",
    myVideos: "✨ My videos",
    allVideos: "See all my videos →",
    dateLocale: "en-GB",
    pricingA: "",
    pricingB: "Simple",
    pricingC: " pricing, no surprises.",
    pricingSub: "Start for free, scale when you're ready.",
    monthly: "Monthly",
    annual: "Yearly",
    twoMonths: "2 months free",
    forever: "forever",
    perMonth: "per month",
    billedYear: (p: string) => `Billed ${p}/year`,
    videosMonth: (n: number) => `${n} videos / month`,
    maxDuration: (s: number) => `Max length: ${s} seconds`,
    autoPost: "Automatic TikTok posting",
    generatorAccess: "Access to the AI generator",
    customHashtags: "Custom hashtags",
    previewMode: "Preview before posting",
    autoSchedule: "Automatic scheduling",
    creativeProfile: "AI creative profile",
    currentPlan: "Current plan",
    lowerPlan: "Lower plan",
    startFree: "Get started for free",
    popular: "Popular",
    allFree: "Everything in Free",
    proSchedule: "Automatic scheduling (3 schedules)",
    proProfile: "AI creative profile (memory)",
    emailSupport: "Email support",
    choosePro: "Choose Pro",
    allPro: "Everything in Pro",
    unlimitedSchedule: "Unlimited scheduling",
    multiAccounts: "Multiple TikTok accounts (up to 3)",
    prioritySupport: "Priority support",
    upgradeBusiness: "Upgrade to Business",
    chooseBusiness: "Choose Business",
    packsDivider: "Or buy videos one at a time",
    nVideos: (n: number) => `${n} videos`,
    perVideo: (p: string) => `${p} / video`,
    buy: "Buy",
    mostPopular: "Most popular",
    bestPrice: "Best value",
    finalTitle: "Ready to automate your TikTok?",
    finalSub: "Join creators who post effortlessly, every day.",
    finalCta: "Create my first video",
    terms: "Terms",
    privacy: "Privacy",
  },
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
  const { lang } = useLang();
  const t = T[lang];
  const howItWorksSteps = t.steps;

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
          title: t.alreadyLinkedTitle,
          titleColor: "text-brand-pink",
          body: t.alreadyLinkedBody,
        }
      : tiktokStatus === "error"
      ? {
          border: "border-red-500/40",
          bg: "bg-red-500/10",
          title: t.errorTitle,
          titleColor: "text-red-400",
          body: t.errorBody,
        }
      : tiktokStatus === "success"
      ? {
          border: "border-brand-teal/40",
          bg: "bg-brand-teal/10",
          title: t.successTitle,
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
              aria-label={t.close}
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
              {t.badge}
            </div>

            {/* Title */}
            <h1
              className={`font-display font-extrabold leading-[1.1] ${
                isSignedIn ? "text-4xl md:text-6xl" : "text-5xl md:text-7xl"
              }`}
            >
              {t.heroLine1}
              <br />
              META<span className="italic text-accent">TIK</span>
              <br />
              {t.heroLine3}<span className="text-accent">.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-ink-muted md:mx-0 md:text-lg">
              {t.heroSub}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                href={ctaHref}
                className="btn-glow rounded-xl bg-accent px-6 py-3 font-bold text-white transition-all hover:scale-[1.03] hover:opacity-90"
              >
                {t.ctaStart}
              </Link>
              {isSignedIn && (
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition-all hover:bg-white/5"
                >
                  {t.ctaVideos}
                </Link>
              )}
            </div>

            {!isSignedIn && (
              <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-ink-muted md:justify-start">
                <span>{t.perk1}</span>
                <span>{t.perk2}</span>
                <span>{t.perk3}</span>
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
                alt={t.robotAlt}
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
                    {t.statViews}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-xs text-ink-muted">
                    {t.statSpeed}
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
            <span className="text-accent">{t.howA}</span>{t.howB}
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
              <h2 className="font-display text-xl font-bold">{t.myVideos}</h2>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-accent transition-opacity hover:opacity-80"
              >
                {t.allVideos}
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {recentVideos.map((video) => {
                const s = {
                  label: t.status[video.status] ?? video.status,
                  color: STATUS_COLORS[video.status] ?? "text-ink-muted",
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
                      {new Date(video.createdAt).toLocaleDateString(t.dateLocale, {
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
            {t.pricingA}<span className="text-accent">{t.pricingB}</span>{t.pricingC}
          </h2>
          <p className="mb-10 text-center text-sm text-ink-muted">
            {t.pricingSub}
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
                {t.monthly}
              </button>
              <button
                onClick={() => setBillingAnnual(true)}
                className={`flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                  billingAnnual ? "bg-accent text-white" : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                {t.annual}
                <span className="rounded-full bg-brand-teal/20 px-1.5 py-0.5 text-[10px] font-bold text-brand-teal">
                  {t.twoMonths}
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
                <p className="mt-1 text-xs text-ink-faint">{t.forever}</p>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.videosMonth(2)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.maxDuration(4)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.autoPost}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.generatorAccess}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.customHashtags}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#444]">✕</span>
                  <span className="text-ink-faint">{t.previewMode}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#444]">✕</span>
                  <span className="text-ink-faint">{t.autoSchedule}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#444]">✕</span>
                  <span className="text-ink-faint">{t.creativeProfile}</span>
                </li>
              </ul>
              {isSignedIn ? (
                userPlan === "free" ? (
                  <button disabled className={DISABLED_BTN}>{t.currentPlan}</button>
                ) : (
                  <button disabled className={DISABLED_BTN}>{t.lowerPlan}</button>
                )
              ) : (
                <Link
                  href="/sign-up"
                  className="mt-8 block w-full rounded-xl border border-white/20 py-3 text-center text-sm font-semibold text-white transition-all hover:bg-white/5"
                >
                  {t.startFree}
                </Link>
              )}
            </div>

            {/* Pro — featured */}
            <div className="relative flex flex-col rounded-2xl border-2 border-accent bg-surface p-6 shadow-[0_0_30px_rgba(255,0,80,0.2)] md:scale-[1.03]">
              <span className="absolute right-4 top-4 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-white">
                {t.popular}
              </span>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">Pro ⭐</p>
              <div className="mt-4">
                {billingAnnual ? (
                  <>
                    <span className="font-display text-4xl font-extrabold">15,99 €</span>
                    <span className="ml-2 text-sm text-ink-faint line-through">19,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">{t.billedYear("191,88 €")}</p>
                  </>
                ) : (
                  <>
                    <span className="font-display text-4xl font-extrabold">19,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">{t.perMonth}</p>
                  </>
                )}
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.videosMonth(25)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.maxDuration(8)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.allFree}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.proSchedule}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.proProfile}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.emailSupport}</span>
                </li>
              </ul>
              {isSignedIn && userPlan === "pro" ? (
                <button disabled className={DISABLED_BTN}>{t.currentPlan}</button>
              ) : isSignedIn && userPlan === "business" ? (
                <button disabled className={DISABLED_BTN}>{t.lowerPlan}</button>
              ) : (
                <button
                  onClick={() => goCheckout(`/checkout?plan=pro&billing=${billingAnnual ? "annual" : "monthly"}`)}
                  className="btn-glow mt-8 w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-all hover:scale-[1.02] hover:opacity-90"
                >
                  {t.choosePro}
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
                    <p className="mt-1 text-xs text-ink-faint">{t.billedYear("479,88 €")}</p>
                  </>
                ) : (
                  <>
                    <span className="font-display text-4xl font-extrabold">49,99 €</span>
                    <p className="mt-1 text-xs text-ink-faint">{t.perMonth}</p>
                  </>
                )}
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.videosMonth(80)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.maxDuration(8)}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.allPro}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.unlimitedSchedule}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.multiAccounts}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-bold text-brand-teal">✓</span>
                  <span>{t.prioritySupport}</span>
                </li>
              </ul>
              {isSignedIn && userPlan === "business" ? (
                <button disabled className={DISABLED_BTN}>{t.currentPlan}</button>
              ) : isSignedIn && userPlan === "pro" ? (
                <button
                  onClick={() => goCheckout(`/checkout?plan=business&billing=${billingAnnual ? "annual" : "monthly"}`)}
                  className="mt-8 w-full rounded-xl border border-white/20 py-3 text-sm font-semibold text-white transition-all hover:bg-white/5"
                >
                  {t.upgradeBusiness}
                </button>
              ) : (
                <button
                  onClick={() => goCheckout(`/checkout?plan=business&billing=${billingAnnual ? "annual" : "monthly"}`)}
                  className="mt-8 w-full rounded-xl border border-white/20 py-3 text-sm font-semibold text-white transition-all hover:bg-white/5"
                >
                  {t.chooseBusiness}
                </button>
              )}
            </div>
          </div>

          {/* Packs divider */}
          <div className="my-14 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <p className="text-sm text-ink-faint">{t.packsDivider}</p>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Packs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="card-glow rounded-2xl bg-white/[0.03] p-5 text-center">
              <p className="font-bold text-ink-primary">{t.nVideos(5)}</p>
              <p className="mt-2 font-display text-3xl font-extrabold">4,99 €</p>
              <p className="mt-1 text-xs text-ink-faint">{t.perVideo("1,00 €")}</p>
              <button
                onClick={() => goCheckout("/checkout?pack=5")}
                className="mt-4 w-full rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/5"
              >
                {t.buy}
              </button>
            </div>
            <div className="card-glow relative rounded-2xl bg-white/[0.03] p-5 text-center">
              <span className="absolute right-3 top-3 rounded-full bg-brand-teal/20 px-2 py-0.5 text-xs font-bold text-brand-teal">
                {t.mostPopular}
              </span>
              <p className="font-bold text-ink-primary">{t.nVideos(15)}</p>
              <p className="mt-2 font-display text-3xl font-extrabold">12,99 €</p>
              <p className="mt-1 text-xs text-ink-faint">{t.perVideo("0,87 €")}</p>
              <button
                onClick={() => goCheckout("/checkout?pack=15")}
                className="mt-4 w-full rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/5"
              >
                {t.buy}
              </button>
            </div>
            <div className="card-glow relative rounded-2xl bg-white/[0.03] p-5 text-center">
              <span className="absolute right-3 top-3 rounded-full bg-brand-teal/20 px-2 py-0.5 text-xs font-bold text-brand-teal">
                {t.bestPrice}
              </span>
              <p className="font-bold text-ink-primary">{t.nVideos(50)}</p>
              <p className="mt-2 font-display text-3xl font-extrabold">34,99 €</p>
              <p className="mt-1 text-xs text-ink-faint">{t.perVideo("0,70 €")}</p>
              <button
                onClick={() => goCheckout("/checkout?pack=50")}
                className="mt-4 w-full rounded-xl border border-white/20 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/5"
              >
                {t.buy}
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
                {t.finalTitle}
              </h2>
              <p className="mt-3 text-ink-muted">
                {t.finalSub}
              </p>
              <Link
                href="/sign-up"
                className="btn-glow mt-6 inline-block rounded-xl bg-accent px-8 py-4 font-bold text-white transition-opacity hover:opacity-90"
              >
                {t.finalCta}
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
            {t.terms}
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-ink-primary">
            {t.privacy}
          </Link>
        </div>
      </footer>

      <OnboardingModal open={showOnboarding} onClose={closeOnboarding} />
    </main>
  );
}
