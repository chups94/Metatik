import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureUserWithZernioProfile } from "@/lib/onboarding";
import ProfilesManager from "./profiles-manager";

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawProfiles = await db.creativeProfile.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const profiles = rawProfiles.map((p: any) => ({
    id: p.id as string,
    name: p.name as string,
    description: p.description as string,
    avatarUrl: p.avatarUrl as string | null,
    style: p.style as string | null,
    tone: p.tone as string | null,
    language: p.language as string,
  }));

  return (
    <main className="min-h-screen bg-base px-8 pb-16 pt-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-extrabold text-ink-primary">Mes profils créatifs IA</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ces profils guident l&apos;IA pour personnaliser tes vidéos. Tu peux en créer jusqu&apos;à 5 et les sélectionner lors de la génération.
          </p>
        </div>
        <ProfilesManager initialProfiles={profiles} />
      </div>
    </main>
  );
}
