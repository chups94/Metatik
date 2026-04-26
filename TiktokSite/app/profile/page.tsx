import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ensureUserWithZernioProfile } from "@/lib/onboarding";
import CreativeProfileForm from "./creative-profile-form";

export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (email) await ensureUserWithZernioProfile({ clerkUserId: userId, email });

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { creativeProfile: true },
  });

  if (!user) redirect("/");

  const profile = user.creativeProfile
    ? {
        description: user.creativeProfile.description,
        style: user.creativeProfile.style,
        tone: user.creativeProfile.tone,
        language: user.creativeProfile.language,
      }
    : null;

  return (
    <main className="min-h-screen bg-base px-6 py-24">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link href="/" className="text-xs text-ink-muted hover:text-ink-primary transition-colors">
            ← Retour
          </Link>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-8">
          <h1 className="font-display text-2xl font-bold text-ink-primary">Mon profil créatif IA</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ces infos guident l&apos;IA pour personnaliser tes vidéos. Pré-remplissent le formulaire de génération.
          </p>

          <div className="mt-8">
            <CreativeProfileForm initial={profile} />
          </div>
        </div>
      </div>
    </main>
  );
}
