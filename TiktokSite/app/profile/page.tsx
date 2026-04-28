import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureUserWithZernioProfile } from "@/lib/onboarding";
import CreativeProfileForm from "./creative-profile-form";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (email) await ensureUserWithZernioProfile({ clerkUserId: userId, email });

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) redirect("/");

  const sub = await db.subscription.findUnique({ where: { userId: user.id } });
  if (!sub || sub.plan === "free") redirect("/dashboard/settings?upgrade=true");

  const rawProfile = await db.creativeProfile.findUnique({ where: { userId: user.id } });
  const profile = rawProfile
    ? {
        description: rawProfile.description as string,
        style: rawProfile.style as string | null,
        tone: rawProfile.tone as string | null,
        language: rawProfile.language as string,
      }
    : null;

  return (
    <main className="min-h-screen bg-base px-8 pb-16 pt-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-border bg-surface p-8">
          <h1 className="font-display text-3xl font-extrabold text-ink-primary">Mon profil créatif IA</h1>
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
