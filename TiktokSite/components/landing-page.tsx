"use client";

import { motion } from "framer-motion";
import { Play, Workflow, Zap } from "lucide-react";
import GenerateForm from "./generate-form";
import Header from "./header";

const demoFrames = [
  { title: "Molten Burgerverse", tint: "from-neon-pink/40 to-neon-cyan/20" },
  { title: "Hyperphone Teardown", tint: "from-neon-green/35 to-neon-pink/20" },
  { title: "Candy Nebula Core", tint: "from-neon-cyan/30 to-neon-green/20" },
];

const steps = [
  {
    title: "Describe a concept",
    body: "Enter any object, style, or mood. Your words become the seed for a macro journey.",
    icon: Zap,
  },
  {
    title: "AI pipeline executes",
    body: "n8n chains Gemini prompt engineering, Veo generation, and TikTok automation behind the scenes.",
    icon: Workflow,
  },
  {
    title: "Auto-publish to TikTok",
    body: "Your surreal infinite zoom video is rendered and published without manual editing.",
    icon: Play,
  },
];

type LandingPageProps = {
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
};

export default function LandingPage({ tiktokConnected, tiktokDisplayName, tiktokAvatarUrl }: LandingPageProps) {
  return (
    <main className="relative overflow-hidden">
      <Header
        tiktokConnected={tiktokConnected}
        tiktokDisplayName={tiktokDisplayName}
        tiktokAvatarUrl={tiktokAvatarUrl}
      />

      <section className="cyber-grid relative px-6 pb-20 pt-28 md:px-10 md:pb-28 md:pt-36">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="mb-6 inline-flex rounded-full border border-neon-cyan/35 bg-neon-cyan/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-neon-cyan">
              AI TikTok Video Forge
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight text-white md:text-6xl">
              Turn Any Object into a Viral Infinite Zoom TikTok
            </h1>
            <p className="mt-6 font-body text-base text-white/70 md:text-lg">
              Type a concept. Our autonomous AI stack transforms it into surreal macro cinematics and posts
              it to TikTok for you.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.65, ease: "easeOut" }}
            className="mx-auto mt-10 max-w-2xl rounded-2xl border border-white/10 bg-black/45 p-5 backdrop-blur"
          >
            <GenerateForm />
          </motion.div>
        </div>
      </section>

      <section className="px-6 pb-24 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.2fr,1fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">How It Works</h2>
            <div className="mt-7 space-y-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.article
                    key={step.title}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.45, delay: index * 0.1 }}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="mb-3 inline-flex rounded-lg bg-neon-pink/20 p-2 text-neon-pink">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-xl text-white">{step.title}</h3>
                    <p className="mt-2 font-body text-sm text-white/70">{step.body}</p>
                  </motion.article>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">Recent Generations</h2>
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {demoFrames.map((frame, index) => (
                <motion.div
                  key={frame.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                  className="relative mx-auto w-full max-w-[240px]"
                >
                  <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/15 bg-black/50 p-3">
                    <div className={`h-full w-full rounded-xl bg-gradient-to-b ${frame.tint} animate-glowPulse`} />
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.16),transparent_45%)]" />
                    <div className="absolute bottom-3 left-3 right-3 rounded-md bg-black/55 p-2 text-center text-xs font-semibold tracking-wide text-white/90">
                      {frame.title}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}