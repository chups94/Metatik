"use client";

import { useLang } from "./language-provider";
import type { Lang } from "@/lib/i18n";

function FrenchFlag() {
  return (
    <svg viewBox="0 0 3 2" className="h-3.5 w-5 rounded-[2px]" aria-hidden="true">
      <rect width="1" height="2" x="0" fill="#0055A4" />
      <rect width="1" height="2" x="1" fill="#FFFFFF" />
      <rect width="1" height="2" x="2" fill="#EF4135" />
    </svg>
  );
}

function UkFlag() {
  return (
    <svg viewBox="0 0 60 30" className="h-3.5 w-5 rounded-[2px]" aria-hidden="true">
      <clipPath id="uk-flag-clip">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#uk-flag-clip)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

const OPTIONS: { lang: Lang; label: string; Flag: () => React.JSX.Element }[] = [
  { lang: "fr", label: "Français", Flag: FrenchFlag },
  { lang: "en", label: "English", Flag: UkFlag },
];

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();

  return (
    <div
      role="group"
      aria-label={lang === "fr" ? "Langue" : "Language"}
      className={`flex items-center gap-0.5 rounded-xl border border-white/10 bg-white/5 p-0.5 ${className}`}
    >
      {OPTIONS.map(({ lang: option, label, Flag }) => {
        const active = option === lang;
        return (
          <button
            key={option}
            type="button"
            onClick={() => !active && setLang(option)}
            aria-pressed={active}
            title={label}
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold uppercase transition-all ${
              active ? "bg-white/15 text-white" : "text-white/50 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Flag />
            {option}
          </button>
        );
      })}
    </div>
  );
}
