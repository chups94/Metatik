import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { STRIPE_PRICES } from "@/lib/stripe-prices";
import CheckoutForm from "./checkout-form";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

type SearchParams = {
  plan?: string;
  billing?: string;
  pack?: string;
};

const PLAN_INFO: Record<string, { label: string; features: string[] }> = {
  pro: {
    label: "Forfait Pro ⭐",
    features: ["25 vidéos / mois", "Durée max 8s", "Planification automatique", "Profil créatif IA", "Support email"],
  },
  business: {
    label: "Forfait Business 🏆",
    features: ["80 vidéos / mois", "Durée max 8s", "Planifications illimitées", "Multi-comptes TikTok (×3)", "Support prioritaire"],
  },
};

const PACK_INFO: Record<string, { label: string; priceLabel: string; amountCents: number }> = {
  "5":  { label: "Pack 5 vidéos",  priceLabel: "4,99 €",  amountCents: 499 },
  "15": { label: "Pack 15 vidéos", priceLabel: "12,99 €", amountCents: 1299 },
  "50": { label: "Pack 50 vidéos", priceLabel: "34,99 €", amountCents: 3499 },
};

const SUBSCRIPTION_PRICES: Record<string, Record<string, string>> = {
  pro:      { monthly: "19,99 €/mois", annual: "15,99 €/mois · facturé 191,88 €/an" },
  business: { monthly: "49,99 €/mois", annual: "39,99 €/mois · facturé 479,88 €/an" },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { userId } = await auth();
  if (!userId) {
    const sp = await searchParams;
    const qs = new URLSearchParams(sp as Record<string, string>).toString();
    redirect(`/sign-in?redirect_url=/checkout${qs ? `?${qs}` : ""}`);
  }

  const sp = await searchParams;
  const { plan, billing = "monthly", pack } = sp;

  // Validate params
  if (!plan && !pack) redirect("/");
  if (plan && !PLAN_INFO[plan]) redirect("/");
  if (pack && !PACK_INFO[pack]) redirect("/");

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) redirect("/");

  const sub = await db.subscription.findUnique({ where: { userId: user.id } });

  // If already has active sub and trying to buy a plan
  let alreadySubscribed = false;
  if (plan && sub?.stripeSubscriptionId) {
    alreadySubscribed = true;
  }

  // Resolve priceId
  let priceId = "";
  if (plan) {
    if (plan === "pro") priceId = billing === "annual" ? STRIPE_PRICES.pro_annual : STRIPE_PRICES.pro_monthly;
    if (plan === "business") priceId = billing === "annual" ? STRIPE_PRICES.business_annual : STRIPE_PRICES.business_monthly;
  }
  if (pack) {
    if (pack === "5") priceId = STRIPE_PRICES.pack_5;
    if (pack === "15") priceId = STRIPE_PRICES.pack_15;
    if (pack === "50") priceId = STRIPE_PRICES.pack_50;
  }

  const mode = plan ? "subscription" : "pack";
  const planInfo = plan ? PLAN_INFO[plan] : null;
  const packInfo = pack ? PACK_INFO[pack] : null;
  const priceLabel = plan ? SUBSCRIPTION_PRICES[plan]?.[billing] : packInfo?.priceLabel;

  return (
    <main className="min-h-screen bg-[#0a0a0a] px-4 py-12 md:px-8">
      <div className="mx-auto max-w-5xl">
        <a href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink-primary">
          ← Retour
        </a>

        {alreadySubscribed ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center">
            <p className="text-2xl font-bold text-ink-primary">Abonnement actif</p>
            <p className="mt-3 text-sm text-ink-muted">
              Tu as déjà un abonnement {sub?.plan === "pro" ? "Pro ⭐" : "Business 🏆"} actif.
              Gère-le depuis tes paramètres.
            </p>
            <a
              href="/dashboard/settings"
              className="btn-glow mt-6 inline-block rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white"
            >
              Gérer mon abonnement →
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
            {/* Left — payment form */}
            <div className="rounded-2xl border border-[#1e1e1e] bg-[#141414] p-6 md:p-8">
              <h1 className="font-display text-2xl font-extrabold text-ink-primary">
                {mode === "subscription" ? "Choisir votre forfait" : "Acheter un pack"}
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                {mode === "subscription"
                  ? "Paiement sécurisé via Stripe"
                  : "Achat unique · Vidéos cumulables avec votre abonnement"}
              </p>

              <div className="mt-6">
                <p className="mb-1 text-xs font-semibold text-ink-muted">Email</p>
                <div className="rounded-xl border border-[#1e1e1e] bg-[#1a1a1a] px-4 py-2.5 text-sm text-ink-primary">
                  {user.email}
                </div>
              </div>

              <div className="mt-6">
                <CheckoutForm
                  mode={mode}
                  priceId={priceId}
                  billingCycle={billing as "monthly" | "annual"}
                  plan={plan ?? null}
                  email={user.email}
                />
              </div>

              <p className="mt-4 text-xs text-ink-faint">
                En continuant, vous acceptez nos{" "}
                <a href="/terms" className="underline hover:text-ink-muted">
                  conditions d&apos;utilisation
                </a>
                . Annulable à tout moment.
              </p>
            </div>

            {/* Right — order summary */}
            <div className="rounded-2xl border border-[#1e1e1e] bg-[#1a1a1a] p-6 lg:self-start">
              <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-faint">
                Récapitulatif
              </h2>

              {planInfo && (
                <>
                  <p className="font-display text-lg font-extrabold text-ink-primary">{planInfo.label}</p>
                  <ul className="mt-3 space-y-1.5">
                    {planInfo.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-ink-muted">
                        <span className="font-bold text-brand-teal">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {packInfo && (
                <>
                  <p className="font-display text-lg font-extrabold text-ink-primary">{packInfo.label}</p>
                  <p className="mt-1 text-xs text-ink-muted">Vidéos bonus · ne se reset pas chaque mois</p>
                </>
              )}

              <div className="my-4 h-px bg-[#1e1e1e]" />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>
                    {mode === "subscription"
                      ? `Abonnement ${billing === "annual" ? "annuel" : "mensuel"}`
                      : packInfo?.label}
                  </span>
                  <span>{priceLabel}</span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Taxes estimées</span>
                  <span>0,00 €</span>
                </div>
              </div>

              <div className="my-4 h-px bg-[#1e1e1e]" />

              <div className="flex justify-between font-display text-base font-extrabold text-ink-primary">
                <span>Dû aujourd&apos;hui</span>
                <span>
                  {mode === "subscription"
                    ? billing === "annual"
                      ? plan === "pro" ? "191,88 €" : "479,88 €"
                      : plan === "pro" ? "19,99 €" : "49,99 €"
                    : packInfo?.priceLabel}
                </span>
              </div>

              {mode === "subscription" && billing === "annual" && (
                <p className="mt-1 text-center text-xs text-brand-teal">
                  soit {plan === "pro" ? "15,99 €" : "39,99 €"}/mois · 2 mois offerts
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
