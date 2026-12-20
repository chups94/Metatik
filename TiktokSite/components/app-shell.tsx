"use client";

import { UserButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import PublicHeader from "./public-header";
import Sidebar from "./sidebar";
import LanguageSwitcher from "./language-switcher";

function PlanBadge() {
  const [badge, setBadge] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        const plan = d?.subscription?.plan;
        if (plan === "pro") setBadge("⭐");
        else if (plan === "business") setBadge("🏆");
      })
      .catch(() => {});
  }, []);

  if (!badge) return null;
  return (
    <span className="mr-3 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-bold text-accent">
      {badge} {badge === "⭐" ? "Pro" : "Business"}
    </span>
  );
}

const PARTICLES = [
  { top: "5%",  left: "10%", size: 2, color: "#FF0050", opacity: 0.20, delay: "0s",   dur: "4s"   },
  { top: "18%", left: "82%", size: 3, color: "#00D2A0", opacity: 0.15, delay: "1.5s", dur: "5s"   },
  { top: "32%", left: "4%",  size: 2, color: "#ffffff", opacity: 0.12, delay: "2.2s", dur: "3.8s" },
  { top: "48%", left: "91%", size: 2, color: "#FF0050", opacity: 0.18, delay: "0.8s", dur: "6s"   },
  { top: "62%", left: "18%", size: 3, color: "#00D2A0", opacity: 0.15, delay: "3s",   dur: "4.5s" },
  { top: "72%", left: "78%", size: 2, color: "#ffffff", opacity: 0.10, delay: "1.2s", dur: "5.5s" },
  { top: "82%", left: "48%", size: 2, color: "#FF0050", opacity: 0.20, delay: "2.5s", dur: "4s"   },
  { top: "92%", left: "28%", size: 3, color: "#00D2A0", opacity: 0.15, delay: "0.5s", dur: "3.2s" },
  { top: "22%", left: "58%", size: 1, color: "#ffffff", opacity: 0.12, delay: "1.8s", dur: "6.5s" },
  { top: "55%", left: "38%", size: 2, color: "#FF0050", opacity: 0.15, delay: "3.5s", dur: "5s"   },
];

function ParticlesBg() {
  return (
    <div className="bg-particles">
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="pointer-events-none absolute rounded-full"
          style={{
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            opacity: p.opacity,
            animation: `twinkle ${p.dur} ease-in-out ${p.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}

type AppShellProps = {
  isSignedIn: boolean;
  tiktokConnected: boolean;
  tiktokDisplayName?: string | null;
  tiktokAvatarUrl?: string | null;
  children: React.ReactNode;
};

export default function AppShell({
  isSignedIn,
  tiktokConnected,
  tiktokDisplayName,
  tiktokAvatarUrl,
  children,
}: AppShellProps) {
  if (!isSignedIn) {
    return (
      <>
        <ParticlesBg />
        <PublicHeader />
        <div className="relative z-10">{children}</div>
      </>
    );
  }

  return (
    <div className="flex min-h-screen">
      <ParticlesBg />
      <Sidebar
        tiktokConnected={tiktokConnected}
        tiktokDisplayName={tiktokDisplayName}
        tiktokAvatarUrl={tiktokAvatarUrl}
      />
      <div className="relative z-10 ml-60 min-h-screen flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-end border-b border-[#1e1e1e] bg-[#0a0a0a]/80 px-6 backdrop-blur-sm">
          <LanguageSwitcher className="mr-3" />
          <PlanBadge />
          <UserButton />
        </header>
        {children}
      </div>
    </div>
  );
}
