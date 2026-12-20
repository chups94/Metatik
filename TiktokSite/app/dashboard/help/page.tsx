import { HelpCircle, Mail, ChevronDown } from "lucide-react";
import { getLang } from "@/lib/i18n-server";

const T = {
  fr: {
    faq: [
      {
        q: "Pourquoi ma vidéo est en erreur ?",
        a: "La génération peut échouer si le prompt est trop court, si un service tiers est temporairement indisponible, ou si le quota mensuel est atteint. Réessaie avec un prompt plus détaillé ou contacte le support.",
      },
      {
        q: "Pourquoi TikTok publie en privé ?",
        a: "TikTok impose parfois une publication en privé lors de la première connexion d'une application tierce. Va dans tes paramètres TikTok et passe la vidéo en public manuellement, ou délie et relie ton compte.",
      },
      {
        q: "Comment gérer mon abonnement ?",
        a: "Depuis Paramètres > Abonnement, clique sur « Gérer mon abonnement » pour accéder au portail Stripe. Tu peux y modifier, suspendre ou annuler ton forfait.",
      },
    ],
    title: "Besoin d'aide ?",
    subtitle: "Une question, un bug ou besoin d'aide avec MetaTik ?",
    contact: "Contact",
    responseTime: "Réponse sous 24–48h (jours ouvrés)",
    faqTitle: "Questions fréquentes",
  },
  en: {
    faq: [
      {
        q: "Why did my video fail?",
        a: "Generation can fail if the prompt is too short, if a third-party service is temporarily down, or if you've reached your monthly quota. Try again with a more detailed prompt or contact support.",
      },
      {
        q: "Why does TikTok post my video as private?",
        a: "TikTok sometimes forces private posting the first time a third-party app is connected. Open your TikTok settings and make the video public manually, or unlink and relink your account.",
      },
      {
        q: "How do I manage my subscription?",
        a: "In Settings > My plan, click \"Manage my subscription\" to open the Stripe portal. From there you can change, pause or cancel your plan.",
      },
    ],
    title: "Need help?",
    subtitle: "A question, a bug, or need a hand with MetaTik?",
    contact: "Contact",
    responseTime: "Reply within 24–48h (business days)",
    faqTitle: "Frequently asked questions",
  },
};

export default async function HelpPage() {
  const t = T[await getLang()];
  return (
    <div className="mx-auto max-w-2xl space-y-8 py-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-accent" />
          <h1 className="font-display text-2xl font-extrabold text-ink-primary">
            {t.title}
          </h1>
        </div>
        <p className="text-sm text-ink-muted">
          {t.subtitle}
        </p>
      </div>

      {/* Contact */}
      <div className="rounded-2xl border border-white/[0.08] bg-surface p-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-ink-faint">
          {t.contact}
        </p>
        <a
          href="mailto:support@metatik.fr"
          className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 transition-colors hover:bg-white/[0.06]"
        >
          <Mail className="h-4 w-4 flex-shrink-0 text-accent" />
          <div>
            <p className="text-sm font-semibold text-ink-primary">support@metatik.fr</p>
            <p className="text-xs text-ink-faint">{t.responseTime}</p>
          </div>
        </a>
      </div>

      {/* FAQ */}
      <div className="rounded-2xl border border-white/[0.08] bg-surface p-5">
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-faint">
          {t.faqTitle}
        </p>
        <div className="space-y-3">
          {t.faq.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border border-white/[0.06] bg-white/[0.03]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-ink-primary">
                {item.q}
                <ChevronDown className="h-4 w-4 flex-shrink-0 text-ink-faint transition-transform group-open:rotate-180" />
              </summary>
              <p className="border-t border-white/[0.06] px-4 py-3 text-sm text-ink-muted">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
