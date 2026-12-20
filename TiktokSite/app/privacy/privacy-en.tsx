import Link from "next/link";
import { Shield, AlertCircle } from "lucide-react";
import { DataBlock, Section, Ul } from "@/components/legal";

export default function PrivacyEn() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] px-4 py-12 text-white">
      <div className="mx-auto max-w-[900px] space-y-10">

        {/* Header */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8">
          <div className="mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#FF0050]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF0050]">
              Privacy
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-white/55 md:text-base">
            How MetaTik collects, uses and protects your personal data.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Last updated: <span className="text-white/30 italic">[to be completed]</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
              Compliant with the{" "}
              <span className="font-semibold text-white/70">GDPR</span>
            </span>
          </div>
        </div>

        {/* Note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs text-white/35">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          <span>
            This document is provided for information only and will be completed with the
            company&apos;s final legal details before public launch. This English version is a
            translation for convenience; the French version prevails in case of discrepancy.
          </span>
        </div>

        {/* Sections */}
        <div className="space-y-8">

          <Section num={1} title="Introduction">
            <p>
              This Privacy Policy explains how MetaTik collects, uses, stores and protects
              users&apos; personal data as part of its AI video generation and posting service.
            </p>
            <p>
              MetaTik is committed to processing personal data in a transparent, limited and
              secure way, in line with applicable data protection rules.
            </p>
          </Section>

          <Section num={2} title="Data controller">
            <p>The data controller is:</p>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-1.5 font-mono text-xs">
              {[
                ["Company name", "[to be completed]"],
                ["Address", "[to be completed]"],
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
              These details will be completed with the company&apos;s final legal information.
            </p>
          </Section>

          <Section num={3} title="Data collected">
            <p>MetaTik may collect the following categories of data:</p>
            <div className="space-y-3 mt-2">
              <DataBlock
                title="Account data"
                items={[
                  "email address;",
                  "user ID;",
                  "account creation date;",
                  "authentication-related information.",
                ]}
              />
              <DataBlock
                title="TikTok data"
                items={[
                  "TikTok ID required for the connection;",
                  "display name;",
                  "avatar;",
                  "access and refresh tokens required to post through the TikTok API.",
                ]}
              />
              <DataBlock
                title="Video data"
                items={[
                  "prompts entered by the user;",
                  "generation options;",
                  "captions and hashtags;",
                  "video status;",
                  "temporary preview URL;",
                  "TikTok post ID when available.",
                ]}
              />
              <DataBlock
                title="Creative profile data"
                items={[
                  "profile name;",
                  "description;",
                  "avatar uploaded by the user;",
                  "style, tone or language preferences.",
                ]}
              />
              <DataBlock
                title="Payment data"
                items={[
                  "chosen plan;",
                  "Stripe customer ID;",
                  "subscription ID;",
                  "payment status;",
                  "billing information processed by Stripe.",
                ]}
              />
              <DataBlock
                title="Technical data"
                items={[
                  "technical logs;",
                  "error events;",
                  "information needed for the security and proper operation of the service.",
                ]}
              />
            </div>
            <p>
              MetaTik does not directly store full credit card numbers.
            </p>
          </Section>

          <Section num={4} title="Purposes of processing">
            <p>The data is used to:</p>
            <Ul
              items={[
                "create and manage the user account;",
                "authenticate the user;",
                "connect the TikTok account;",
                "generate AI videos;",
                "allow videos to be previewed or posted;",
                "manage quotas, plans and subscriptions;",
                "process payments;",
                "provide user support;",
                "secure the service;",
                "fix bugs and improve MetaTik;",
                "comply with applicable legal obligations.",
              ]}
            />
          </Section>

          <Section num={5} title="Legal bases">
            <p>Depending on the case, processing is based on:</p>
            <Ul
              items={[
                "performance of the contract, to provide the MetaTik service;",
                "the user's consent, in particular to connect TikTok or use certain features;",
                "MetaTik's legitimate interest, in particular to secure and improve the service;",
                "compliance with legal obligations, in particular accounting or tax obligations.",
              ]}
            />
          </Section>

          <Section num={6} title="TikTok data and posting">
            <p>
              When the user connects their TikTok account, MetaTik uses the permissions granted
              through TikTok OAuth to post videos to the user&apos;s TikTok account.
            </p>
            <p>
              MetaTik uses this access only to provide the features requested by the user. The
              user can unlink their TikTok account from MetaTik or revoke access from TikTok.
            </p>
          </Section>

          <Section num={7} title="Payment data">
            <p>
              Payments are processed by Stripe. Payment information is sent to Stripe to manage
              subscriptions, video packs, invoices and payments.
            </p>
            <p>
              MetaTik only keeps the information needed to manage the subscription and the
              customer account.
            </p>
          </Section>

          <Section num={8} title="Third-party services used">
            <p>
              MetaTik may share some data with technical providers that are strictly necessary for
              the service to work, including:
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 mt-2">
              {[
                ["Clerk", "Authentication"],
                ["Stripe", "Payments"],
                ["TikTok", "Connection & posting"],
                ["Vercel", "Hosting"],
                ["Neon / PostgreSQL", "Database"],
                ["n8n", "Pipeline orchestration"],
                ["Google Vertex AI / Veo", "AI generation"],
                ["Temporary storage", "Video preview"],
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
              These providers process data under their own terms and privacy policies, only to the
              extent needed for MetaTik to work.
            </p>
          </Section>

          <Section num={9} title="Transfers outside the European Union">
            <p>
              Some providers may be located outside the European Union or process data outside
              the European Union. In that case, MetaTik makes sure, as far as possible, to rely on
              providers offering appropriate safeguards, in particular contractual or technical
              ones.
            </p>
          </Section>

          <Section num={10} title="Retention periods">
            <p>Data is kept only for as long as needed for the purposes described.</p>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-2 mt-2">
              {[
                ["Account data", "For as long as the account exists"],
                ["TikTok data", "Until the TikTok account is unlinked or the MetaTik account is deleted"],
                ["Prompts & videos", "For as long as the account exists, unless deleted by the user"],
                ["Preview URLs", "Temporary, depending on the storage service used"],
                ["Billing data", "According to the applicable legal periods"],
                ["Technical logs", "A limited period needed for security and diagnostics"],
              ].map(([cat, dur]) => (
                <div key={cat} className="flex flex-col gap-0.5 text-xs sm:flex-row sm:gap-3">
                  <span className="w-52 flex-shrink-0 font-medium text-white/50">{cat}</span>
                  <span className="text-white/35">{dur}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section num={11} title="Security">
            <p>
              MetaTik implements reasonable measures to protect personal data against
              unauthorized access, loss, alteration or disclosure.
            </p>
            <p>
              However, no online service can guarantee absolute security. Users must also protect
              their credentials and access to their account.
            </p>
          </Section>

          <Section num={12} title="User rights">
            <p>Under the GDPR, the user can request:</p>
            <Ul
              items={[
                "access to their data;",
                "correction of inaccurate data;",
                "erasure of their data;",
                "restriction of processing;",
                "objection to certain processing;",
                "portability of their data;",
                "withdrawal of their consent where processing is based on it.",
              ]}
            />
            <p className="mt-3">
              To exercise these rights, the user can contact:
            </p>
            <a
              href="mailto:support@metatik.fr"
              className="inline-block rounded-lg bg-white/[0.04] px-3 py-1.5 font-mono text-sm text-[#FF0050] transition-colors hover:bg-white/[0.07]"
            >
              support@metatik.fr
            </a>
            <p>The user can also lodge a complaint with the CNIL (French data protection authority).</p>
          </Section>

          <Section num={13} title="Account deletion">
            <p>
              The user can request or carry out the deletion of their account from the MetaTik
              settings when this feature is available. Deleting the account deletes or anonymizes
              the associated data, subject to legal retention obligations.
            </p>
          </Section>

          <Section num={14} title="Cookies and similar technologies">
            <p>
              MetaTik may use cookies or similar technologies needed for the service to work, for
              authentication, security or technical audience measurement. A cookie also remembers
              the language you choose.
            </p>
            <p>
              If non-essential cookies are added later, in particular advertising or advanced
              analytics cookies, MetaTik will set up an appropriate information and consent
              mechanism.
            </p>
          </Section>

          <Section num={15} title="Minors">
            <p>
              MetaTik is not intended for children. Users must be old enough to use TikTok, enter
              into a contract and use the services offered. If a minor uses the service, consent
              from a legal guardian may be required.
            </p>
          </Section>

          <Section num={16} title="Changes to this policy">
            <p>
              MetaTik may change this Privacy Policy to reflect changes to the service, the
              providers used or legal obligations. The date of the update will be shown at the
              top of the page.
            </p>
          </Section>

          <Section num={17} title="Contact">
            <p>
              For any question about privacy or personal data:
            </p>
            <a
              href="mailto:support@metatik.fr"
              className="inline-block rounded-lg bg-white/[0.04] px-3 py-1.5 font-mono text-sm text-[#FF0050] transition-colors hover:bg-white/[0.07]"
            >
              support@metatik.fr
            </a>
          </Section>
        </div>

        {/* To be completed */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-white/30">
            Details to complete before launch
          </p>
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            {[
              "Final company name",
              "Registered address",
              "SIRET number if applicable",
              "Domain: metatik.fr (confirmed)",
              "Final support email",
              "Cookie policy if non-essential cookies are added",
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
            ← Back to MetaTik
          </Link>
          <Link href="/terms" className="hover:text-white/60">
            Terms of Service →
          </Link>
        </div>
      </div>
    </div>
  );
}
