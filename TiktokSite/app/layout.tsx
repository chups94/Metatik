import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { enUS, frFR } from "@clerk/localizations";
import AppShellServer from "@/components/app-shell-server";
import { LanguageProvider } from "@/components/language-provider";
import { getLang } from "@/lib/i18n-server";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const META = {
  fr: {
    title: "MetaTik — Génère & Poste tes TikTok avec l'IA",
    description:
      "Décris ton idée, MetaTik crée la vidéo et la publie sur ton TikTok automatiquement.",
  },
  en: {
    title: "MetaTik — Generate & Post your TikToks with AI",
    description:
      "Describe your idea, MetaTik creates the video and posts it to your TikTok automatically.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = META[await getLang()];
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://metatik.fr"),
    title,
    description,
    openGraph: {
      siteName: "MetaTik",
      url: process.env.NEXT_PUBLIC_APP_URL ?? "https://metatik.fr",
      type: "website",
    },
    icons: {
      icon: "/images/robot-icon.png",
      apple: "/images/robot-icon.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();

  return (
    <html lang={lang} className="dark">
      <body
        className={`${plusJakarta.variable} bg-base font-body text-ink-primary antialiased`}
      >
        <ClerkProvider localization={lang === "fr" ? frFR : enUS}>
          <LanguageProvider initialLang={lang}>
            <AppShellServer>{children}</AppShellServer>
          </LanguageProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
