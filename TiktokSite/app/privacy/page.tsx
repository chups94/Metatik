import Link from "next/link";
import { Shield, AlertCircle } from "lucide-react";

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

function DataBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">{title}</p>
      <Ul items={items} />
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] px-4 py-12 text-white">
      <div className="mx-auto max-w-[900px] space-y-10">

        {/* Header */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8">
          <div className="mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#FF0050]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF0050]">
              Confidentialité
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            Politique de confidentialité
          </h1>
          <p className="mt-2 text-white/55 md:text-base">
            Comment MetaTik collecte, utilise et protège vos données personnelles.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Dernière mise à jour : <span className="text-white/30 italic">[à compléter]</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Conforme au{" "}
              <span className="font-semibold text-white/70">RGPD</span>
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

          <Section num={1} title="Introduction">
            <p>
              La présente Politique de confidentialité explique comment MetaTik collecte, utilise,
              conserve et protège les données personnelles des utilisateurs dans le cadre de son
              service de génération et publication de vidéos IA.
            </p>
            <p>
              MetaTik s&apos;engage à traiter les données personnelles de manière transparente,
              limitée et sécurisée, conformément aux règles applicables en matière de protection
              des données.
            </p>
          </Section>

          <Section num={2} title="Responsable du traitement">
            <p>Le responsable du traitement est :</p>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-1.5 font-mono text-xs">
              {[
                ["Nom / raison sociale", "[à compléter]"],
                ["Adresse", "[à compléter]"],
                ["Email", "support@metatik.fr"],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <span className="w-40 flex-shrink-0 text-white/30">{label}</span>
                  <span className={value.startsWith("[") ? "italic text-white/25" : "text-white/60"}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <p>
              Ces informations devront être complétées avec les informations légales définitives
              de l&apos;entreprise.
            </p>
          </Section>

          <Section num={3} title="Données collectées">
            <p>MetaTik peut collecter les catégories de données suivantes :</p>
            <div className="space-y-3 mt-2">
              <DataBlock
                title="Données de compte"
                items={[
                  "adresse email ;",
                  "identifiant utilisateur ;",
                  "date de création du compte ;",
                  "informations liées à l'authentification.",
                ]}
              />
              <DataBlock
                title="Données TikTok"
                items={[
                  "identifiant TikTok nécessaire à la connexion ;",
                  "nom d'affichage ;",
                  "avatar ;",
                  "jetons d'accès et de rafraîchissement nécessaires à la publication via l'API TikTok.",
                ]}
              />
              <DataBlock
                title="Données liées aux vidéos"
                items={[
                  "prompts saisis par l'utilisateur ;",
                  "options de génération ;",
                  "captions et hashtags ;",
                  "statut des vidéos ;",
                  "URL temporaire de prévisualisation ;",
                  "identifiant de publication TikTok lorsque disponible.",
                ]}
              />
              <DataBlock
                title="Données liées aux profils créatifs"
                items={[
                  "nom du profil ;",
                  "description ;",
                  "avatar importé par l'utilisateur ;",
                  "préférences de style, ton ou langue.",
                ]}
              />
              <DataBlock
                title="Données de paiement"
                items={[
                  "forfait choisi ;",
                  "identifiant client Stripe ;",
                  "identifiant d'abonnement ;",
                  "statut de paiement ;",
                  "informations de facturation traitées par Stripe.",
                ]}
              />
              <DataBlock
                title="Données techniques"
                items={[
                  "logs techniques ;",
                  "événements d'erreur ;",
                  "informations nécessaires à la sécurité et au bon fonctionnement du service.",
                ]}
              />
            </div>
            <p>
              MetaTik ne stocke pas directement les numéros complets de carte bancaire.
            </p>
          </Section>

          <Section num={4} title="Finalités du traitement">
            <p>Les données sont utilisées pour :</p>
            <Ul
              items={[
                "créer et gérer le compte utilisateur ;",
                "authentifier l'utilisateur ;",
                "connecter le compte TikTok ;",
                "générer des vidéos IA ;",
                "permettre la prévisualisation ou la publication des vidéos ;",
                "gérer les quotas, forfaits et abonnements ;",
                "traiter les paiements ;",
                "fournir le support utilisateur ;",
                "sécuriser le service ;",
                "corriger les bugs et améliorer MetaTik ;",
                "respecter les obligations légales applicables.",
              ]}
            />
          </Section>

          <Section num={5} title="Bases légales">
            <p>Selon les cas, les traitements reposent sur :</p>
            <Ul
              items={[
                "l'exécution du contrat, pour fournir le service MetaTik ;",
                "le consentement de l'utilisateur, notamment pour connecter TikTok ou utiliser certaines fonctionnalités ;",
                "l'intérêt légitime de MetaTik, notamment pour sécuriser et améliorer le service ;",
                "le respect d'obligations légales, notamment comptables ou fiscales.",
              ]}
            />
          </Section>

          <Section num={6} title="Données TikTok et publication">
            <p>
              Lorsque l&apos;utilisateur connecte son compte TikTok, MetaTik utilise les
              autorisations accordées via TikTok OAuth pour permettre la publication de vidéos
              sur le compte TikTok de l&apos;utilisateur.
            </p>
            <p>
              MetaTik utilise ces accès uniquement pour fournir les fonctionnalités demandées par
              l&apos;utilisateur. L&apos;utilisateur peut délier son compte TikTok depuis MetaTik
              ou révoquer l&apos;accès depuis TikTok.
            </p>
          </Section>

          <Section num={7} title="Données de paiement">
            <p>
              Les paiements sont traités par Stripe. Les informations de paiement sont transmises
              à Stripe afin de gérer les abonnements, packs de vidéos, factures et paiements.
            </p>
            <p>
              MetaTik conserve uniquement les informations nécessaires à la gestion de
              l&apos;abonnement et du compte client.
            </p>
          </Section>

          <Section num={8} title="Services tiers utilisés">
            <p>
              MetaTik peut partager certaines données avec des prestataires techniques strictement
              nécessaires au fonctionnement du service, notamment :
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 mt-2">
              {[
                ["Clerk", "Authentification"],
                ["Stripe", "Paiements"],
                ["TikTok", "Connexion & publication"],
                ["Vercel", "Hébergement"],
                ["Neon / PostgreSQL", "Base de données"],
                ["n8n", "Orchestration du pipeline"],
                ["Google Vertex AI / Veo", "Génération IA"],
                ["Stockage temporaire", "Prévisualisation vidéo"],
              ].map(([name, role]) => (
                <div
                  key={name}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                >
                  <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#FF0050]/60" />
                  <div>
                    <span className="text-xs font-semibold text-white/80">{name}</span>
                    <span className="mx-2 text-white/20">·</span>
                    <span className="text-xs text-white/40">{role}</span>
                  </div>
                </div>
              ))}
            </div>
            <p>
              Ces prestataires traitent les données selon leurs propres conditions et politiques de
              confidentialité, dans la limite nécessaire au fonctionnement de MetaTik.
            </p>
          </Section>

          <Section num={9} title="Transferts hors Union européenne">
            <p>
              Certains prestataires peuvent être situés en dehors de l&apos;Union européenne ou
              traiter des données hors de l&apos;Union européenne. Dans ce cas, MetaTik veille,
              dans la mesure du possible, à s&apos;appuyer sur des prestataires offrant des
              garanties adaptées, notamment contractuelles ou techniques.
            </p>
          </Section>

          <Section num={10} title="Durées de conservation">
            <p>Les données sont conservées uniquement pendant une durée nécessaire aux finalités décrites.</p>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-2 mt-2">
              {[
                ["Données de compte", "Pendant la durée d'existence du compte"],
                ["Données TikTok", "Jusqu'au déliage du compte TikTok ou suppression du compte MetaTik"],
                ["Prompts & vidéos", "Tant que le compte existe, sauf suppression par l'utilisateur"],
                ["URLs de prévisualisation", "Temporaires selon le service de stockage utilisé"],
                ["Données de facturation", "Selon les durées légales applicables"],
                ["Logs techniques", "Durée limitée nécessaire à la sécurité et au diagnostic"],
              ].map(([cat, dur]) => (
                <div key={cat} className="flex flex-col gap-0.5 text-xs sm:flex-row sm:gap-3">
                  <span className="w-52 flex-shrink-0 font-medium text-white/50">{cat}</span>
                  <span className="text-white/35">{dur}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section num={11} title="Sécurité">
            <p>
              MetaTik met en œuvre des mesures raisonnables pour protéger les données personnelles
              contre l&apos;accès non autorisé, la perte, l&apos;altération ou la divulgation.
            </p>
            <p>
              Cependant, aucun service en ligne ne peut garantir une sécurité absolue.
              L&apos;utilisateur doit également protéger ses identifiants et l&apos;accès à son
              compte.
            </p>
          </Section>

          <Section num={12} title="Droits des utilisateurs">
            <p>Conformément au RGPD, l&apos;utilisateur peut demander :</p>
            <Ul
              items={[
                "l'accès à ses données ;",
                "la rectification de données inexactes ;",
                "l'effacement de ses données ;",
                "la limitation du traitement ;",
                "l'opposition à certains traitements ;",
                "la portabilité de ses données ;",
                "le retrait de son consentement lorsque le traitement repose sur celui-ci.",
              ]}
            />
            <p className="mt-3">
              Pour exercer ses droits, l&apos;utilisateur peut contacter :
            </p>
            <a
              href="mailto:support@metatik.fr"
              className="inline-block rounded-lg bg-white/[0.04] px-3 py-1.5 font-mono text-sm text-[#FF0050] transition-colors hover:bg-white/[0.07]"
            >
              support@metatik.fr
            </a>
            <p>L&apos;utilisateur peut également introduire une réclamation auprès de la CNIL.</p>
          </Section>

          <Section num={13} title="Suppression du compte">
            <p>
              L&apos;utilisateur peut demander ou effectuer la suppression de son compte depuis les
              paramètres de MetaTik lorsque cette fonctionnalité est disponible. La suppression du
              compte entraîne la suppression ou l&apos;anonymisation des données associées, sous
              réserve des obligations légales de conservation.
            </p>
          </Section>

          <Section num={14} title="Cookies et technologies similaires">
            <p>
              MetaTik peut utiliser des cookies ou technologies similaires nécessaires au
              fonctionnement du service, à l&apos;authentification, à la sécurité ou à la mesure
              technique d&apos;audience.
            </p>
            <p>
              Si des cookies non essentiels sont ajoutés ultérieurement, notamment publicitaires
              ou analytiques avancés, MetaTik mettra en place un mécanisme d&apos;information et de
              consentement adapté.
            </p>
          </Section>

          <Section num={15} title="Utilisateurs mineurs">
            <p>
              MetaTik n&apos;est pas destiné aux enfants. L&apos;utilisateur doit avoir l&apos;âge
              requis pour utiliser TikTok, conclure un contrat et utiliser les services proposés.
              En cas d&apos;utilisation par un mineur, l&apos;accord d&apos;un représentant légal
              peut être nécessaire.
            </p>
          </Section>

          <Section num={16} title="Modifications de la politique">
            <p>
              MetaTik peut modifier la présente Politique de confidentialité pour tenir compte de
              l&apos;évolution du service, des prestataires utilisés ou des obligations légales. La
              date de mise à jour sera indiquée en haut de la page.
            </p>
          </Section>

          <Section num={17} title="Contact">
            <p>
              Pour toute question relative à la confidentialité ou aux données personnelles :
            </p>
            <a
              href="mailto:support@metatik.fr"
              className="inline-block rounded-lg bg-white/[0.04] px-3 py-1.5 font-mono text-sm text-[#FF0050] transition-colors hover:bg-white/[0.07]"
            >
              support@metatik.fr
            </a>
          </Section>
        </div>

        {/* Encadré informations à compléter */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-white/30">
            Informations à compléter avant lancement
          </p>
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            {[
              "Nom / raison sociale définitive",
              "Adresse légale",
              "Numéro SIRET si applicable",
              "Domaine final (metatik.fr / metatik.eu / …)",
              "Email définitif de support",
              "Politique cookies si cookies non essentiels ajoutés",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <span className="h-1 w-1 flex-shrink-0 rounded-full bg-white/20" />
                <span className="italic text-white/25">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer nav */}
        <div className="flex flex-wrap items-center gap-4 border-t border-white/[0.06] pt-6 text-xs text-white/30">
          <Link href="/" className="hover:text-white/60">
            ← Retour à MetaTik
          </Link>
          <Link href="/terms" className="hover:text-white/60">
            Conditions d&apos;utilisation →
          </Link>
        </div>
      </div>
    </div>
  );
}
