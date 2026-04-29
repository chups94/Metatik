import Link from "next/link";
import { Scale, AlertCircle } from "lucide-react";

function Section({
  num,
  title,
  children,
}: {
  num: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="scroll-mt-8">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-[#FF0050]/10 text-xs font-bold text-[#FF0050]">
          {num}
        </span>
        <h2 className="text-base font-bold text-white">{title}</h2>
      </div>
      <div className="space-y-2 pl-10 text-sm leading-relaxed text-white/65">
        {children}
      </div>
    </section>
  );
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5">
          <span className="mt-[7px] h-1 w-1 flex-shrink-0 rounded-full bg-[#FF0050]/70" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] px-4 py-12 text-white">
      <div className="mx-auto max-w-[900px] space-y-10">

        {/* Header */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8">
          <div className="mb-4 flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#FF0050]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF0050]">
              Légal
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            Conditions d&apos;utilisation
          </h1>
          <p className="mt-2 text-white/55 md:text-base">
            Les règles d&apos;utilisation de MetaTik, notre service de génération et publication de
            vidéos IA.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Dernière mise à jour : <span className="text-white/30 italic">[à compléter]</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Service :{" "}
              <span className="font-semibold text-white/70">MetaTik</span>
            </span>
          </div>
        </div>

        {/* Note discrète */}
        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs text-white/35">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          <span>
            Ce document est fourni à titre indicatif et sera complété avec les informations
            légales définitives de l&apos;entreprise avant lancement public.
          </span>
        </div>

        {/* Sections */}
        <div className="space-y-8">

          <Section num={1} title="Présentation du service">
            <p>
              MetaTik est une application web permettant aux utilisateurs de générer des vidéos
              courtes à l&apos;aide de technologies d&apos;intelligence artificielle, puis de les
              publier sur leur compte TikTok connecté, ou de les prévisualiser avant publication
              selon leur forfait.
            </p>
            <p>
              MetaTik fournit des outils de génération, d&apos;automatisation, de planification, de
              gestion de profils créatifs et de publication. Certaines fonctionnalités peuvent
              être réservées aux forfaits payants.
            </p>
          </Section>

          <Section num={2} title="Acceptation des conditions">
            <p>
              En créant un compte, en utilisant MetaTik ou en connectant un compte TikTok,
              l&apos;utilisateur accepte les présentes Conditions d&apos;utilisation. Si
              l&apos;utilisateur n&apos;accepte pas ces conditions, il ne doit pas utiliser le service.
            </p>
          </Section>

          <Section num={3} title="Création de compte">
            <p>
              L&apos;accès à certaines fonctionnalités nécessite la création d&apos;un compte.
              L&apos;utilisateur s&apos;engage à fournir des informations exactes, à maintenir la
              confidentialité de ses identifiants et à ne pas permettre l&apos;utilisation de son
              compte par un tiers non autorisé.
            </p>
            <p>
              L&apos;authentification peut être assurée par un prestataire tiers tel que Clerk.
            </p>
          </Section>

          <Section num={4} title="Connexion à TikTok">
            <p>
              Pour publier du contenu, l&apos;utilisateur doit connecter son compte TikTok via le
              système d&apos;autorisation officiel de TikTok. MetaTik utilise les permissions
              accordées par l&apos;utilisateur uniquement pour permettre la connexion du compte,
              l&apos;envoi et la publication de vidéos sur son propre compte TikTok.
            </p>
            <p>
              L&apos;utilisateur peut révoquer l&apos;accès à son compte TikTok depuis MetaTik ou
              depuis les paramètres de son compte TikTok.
            </p>
            <p>
              MetaTik ne garantit pas que TikTok acceptera toujours la publication d&apos;une
              vidéo. TikTok peut refuser une publication, limiter certaines fonctionnalités ou
              imposer des règles propres à sa plateforme.
            </p>
          </Section>

          <Section num={5} title="Génération de vidéos par IA">
            <p>
              Les vidéos générées par MetaTik sont produites automatiquement à partir des
              instructions fournies par l&apos;utilisateur. Le résultat peut varier selon la
              qualité du prompt, les modèles utilisés, les limites techniques, les politiques de
              sécurité des fournisseurs IA ou les erreurs de génération.
            </p>
            <p>
              MetaTik ne garantit pas un résultat exact, parfait, viral ou conforme à toutes les
              attentes créatives de l&apos;utilisateur.
            </p>
          </Section>

          <Section num={6} title="Responsabilité de l'utilisateur sur les contenus">
            <p>L&apos;utilisateur est seul responsable :</p>
            <Ul
              items={[
                "des prompts qu'il soumet ;",
                "des contenus qu'il choisit de générer ;",
                "des vidéos qu'il publie ;",
                "des captions, hashtags et textes associés ;",
                "du respect des lois applicables ;",
                "du respect des règles de TikTok et des droits de tiers.",
              ]}
            />
            <p className="mt-3">
              L&apos;utilisateur s&apos;engage à ne pas utiliser MetaTik pour générer ou publier des
              contenus illégaux, haineux, violents, diffamatoires, trompeurs, discriminatoires,
              sexuels explicites, portant atteinte aux droits d&apos;auteur, aux marques, au droit à
              l&apos;image ou aux droits de toute personne.
            </p>
          </Section>

          <Section num={7} title="Contenus interdits">
            <p>Il est interdit d&apos;utiliser MetaTik pour :</p>
            <Ul
              items={[
                "usurper l'identité d'une personne ou d'une marque ;",
                "générer du contenu portant atteinte à la vie privée ;",
                "publier du contenu trompeur, frauduleux ou malveillant ;",
                "générer des contenus visant à harceler, manipuler ou nuire ;",
                "contourner les règles de sécurité des modèles IA ou de TikTok ;",
                "utiliser le service pour du spam, de l'automatisation abusive ou des activités interdites.",
              ]}
            />
            <p className="mt-3">
              MetaTik se réserve le droit de suspendre ou supprimer un compte en cas d&apos;usage
              abusif ou contraire aux présentes conditions.
            </p>
          </Section>

          <Section num={8} title="Forfaits, quotas et paiements">
            <p>
              MetaTik propose plusieurs forfaits, dont un forfait gratuit et des forfaits payants.
              Les fonctionnalités, quotas de vidéos, durées maximales, options de
              prévisualisation, planifications et profils créatifs peuvent varier selon le forfait.
            </p>
            <p>
              Les paiements sont traités par Stripe. MetaTik ne stocke pas directement les
              données complètes de carte bancaire.
            </p>
            <p>
              Les quotas de vidéos peuvent être réinitialisés mensuellement selon le forfait. Les
              packs de vidéos supplémentaires, lorsqu&apos;ils sont proposés, peuvent être soumis à
              des conditions spécifiques indiquées au moment de l&apos;achat.
            </p>
          </Section>

          <Section num={9} title="Annulation et gestion d'abonnement">
            <p>
              L&apos;utilisateur peut gérer ou annuler son abonnement depuis son espace compte ou
              via le portail de paiement mis à disposition. Une annulation peut prendre effet à la
              fin de la période de facturation en cours.
            </p>
            <p>
              Sauf indication contraire ou obligation légale applicable, les paiements déjà
              effectués ne sont pas automatiquement remboursables.
            </p>
          </Section>

          <Section num={10} title="Disponibilité du service">
            <p>
              MetaTik fait ses meilleurs efforts pour assurer la disponibilité du service, mais ne
              garantit pas un accès permanent, ininterrompu ou sans erreur.
            </p>
            <p>
              Le service peut être temporairement indisponible en raison de maintenance, incidents
              techniques, limitations de fournisseurs tiers, indisponibilité de TikTok, de Stripe,
              de Clerk, de l&apos;infrastructure d&apos;hébergement, du pipeline IA ou des modèles
              de génération vidéo.
            </p>
          </Section>

          <Section num={11} title="Services tiers">
            <p>
              MetaTik s&apos;appuie sur plusieurs services tiers, notamment pour :
            </p>
            <Ul
              items={[
                "l'authentification ;",
                "le paiement ;",
                "la génération IA ;",
                "le stockage temporaire ;",
                "la publication TikTok ;",
                "l'hébergement.",
              ]}
            />
            <p className="mt-3">
              MetaTik n&apos;est pas responsable des interruptions, modifications, limitations ou
              décisions prises par ces services tiers.
            </p>
          </Section>

          <Section num={12} title="Propriété intellectuelle">
            <p>
              MetaTik, son interface, son logo, son design, ses textes, ses éléments graphiques et
              son code sont protégés par les droits de propriété intellectuelle applicables.
            </p>
            <p>
              L&apos;utilisateur conserve les droits qu&apos;il détient sur les contenus
              qu&apos;il fournit. Concernant les vidéos générées, l&apos;utilisateur reçoit un
              droit d&apos;usage sur les vidéos générées pour son compte, sous réserve du respect
              des présentes conditions et des règles des fournisseurs IA et plateformes tierces.
            </p>
          </Section>

          <Section num={13} title="Données et confidentialité">
            <p>
              Le traitement des données personnelles est décrit dans la{" "}
              <Link href="/privacy" className="text-[#FF0050] underline-offset-2 hover:underline">
                Politique de confidentialité
              </Link>
              .
            </p>
          </Section>

          <Section num={14} title="Suspension ou résiliation">
            <p>
              MetaTik peut suspendre ou résilier l&apos;accès d&apos;un utilisateur au service en
              cas de violation des présentes conditions, d&apos;activité frauduleuse, de tentative
              de contournement technique, de non-paiement ou d&apos;usage portant atteinte au
              service ou à des tiers.
            </p>
          </Section>

          <Section num={15} title="Limitation de responsabilité">
            <p>
              MetaTik ne peut être tenu responsable des pertes indirectes, pertes de revenus,
              pertes de visibilité, absence de performance sur TikTok, refus de publication par
              TikTok, erreurs de génération IA, indisponibilité temporaire du service ou
              conséquences liées à l&apos;utilisation des contenus publiés par l&apos;utilisateur.
            </p>
          </Section>

          <Section num={16} title="Modification des conditions">
            <p>
              MetaTik peut modifier les présentes Conditions d&apos;utilisation afin de tenir
              compte de l&apos;évolution du service, des obligations légales ou des pratiques
              techniques. Les utilisateurs seront informés en cas de modification importante.
            </p>
          </Section>

          <Section num={17} title="Droit applicable">
            <p>
              Les présentes conditions sont soumises au droit français, sauf disposition légale
              impérative contraire.
            </p>
          </Section>

          <Section num={18} title="Contact">
            <p>
              Pour toute question concernant ces conditions, l&apos;utilisateur peut contacter
              MetaTik à :
            </p>
            <a
              href="mailto:support@metatik.fr"
              className="inline-block rounded-lg bg-white/[0.04] px-3 py-1.5 font-mono text-sm text-[#FF0050] transition-colors hover:bg-white/[0.07]"
            >
              support@metatik.fr
            </a>
          </Section>
        </div>

        {/* Encadré informations légales */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-white/30">
            Informations légales à compléter
          </p>
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            {[
              ["Nom / raison sociale", "[à compléter]"],
              ["Statut juridique", "[à compléter]"],
              ["Adresse", "[à compléter]"],
              ["Email", "support@metatik.fr"],
              ["Domaine", "[metatik.fr / metatik.eu / à compléter]"],
              ["Hébergeur", "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA"],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="text-white/30">{label}</span>
                <span className={value.startsWith("[") ? "italic text-white/20" : "text-white/50"}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer nav */}
        <div className="flex flex-wrap items-center gap-4 border-t border-white/[0.06] pt-6 text-xs text-white/30">
          <Link href="/" className="hover:text-white/60">
            ← Retour à MetaTik
          </Link>
          <Link href="/privacy" className="hover:text-white/60">
            Politique de confidentialité →
          </Link>
        </div>
      </div>
    </div>
  );
}
