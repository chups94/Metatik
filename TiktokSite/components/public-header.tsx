"use client";

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import LanguageSwitcher from "./language-switcher";
import { useLang } from "./language-provider";

const T = {
  fr: { signIn: "Se connecter", start: "Commencer" },
  en: { signIn: "Sign in", start: "Get started" },
};

export default function PublicHeader() {
  const t = T[useLang().lang];

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-white/5 bg-black/60 px-6 py-3 backdrop-blur-xl">
      <Link href="/" className="flex items-center gap-2.5">
        <Image
          src="/images/robot-icon.png"
          alt="MetaTik"
          width={28}
          height={28}
          className="rounded-xl"
        />
        <span className="font-display text-lg font-extrabold tracking-tight">
          <span className="text-white">Meta</span>
          <span className="text-accent">Tik</span>
        </span>
      </Link>

      <div className="flex items-center gap-2">
        <LanguageSwitcher className="mr-1" />
        <SignInButton mode="redirect">
          <button className="rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-white/10">
            {t.signIn}
          </button>
        </SignInButton>
        <SignUpButton mode="redirect">
          <button className="btn-glow rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition-all hover:opacity-90">
            {t.start}
          </button>
        </SignUpButton>
      </div>
    </header>
  );
}
