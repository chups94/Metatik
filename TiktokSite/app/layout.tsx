import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import AppShellServer from "@/components/app-shell-server";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "MetaTik — Génère & Poste tes TikTok avec l'IA",
  description:
    "Décris ton idée, MetaTik crée la vidéo et la publie sur ton TikTok automatiquement.",
  icons: {
    icon: "/images/robot-icon.png",
    apple: "/images/robot-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className="dark">
      <body
        className={`${plusJakarta.variable} bg-base font-body text-ink-primary antialiased`}
      >
        <ClerkProvider>
          <AppShellServer>{children}</AppShellServer>
        </ClerkProvider>
      </body>
    </html>
  );
}
