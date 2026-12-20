import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/onboarding";
import ProfilesManager from "./profiles-manager";


export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (email) await ensureUser({ clerkUserId: userId, email });

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) redirect("/");

  const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  if (!sub || sub.plan === "free") redirect("/dashboard/settings?upgrade=true");

  const profiles = await prisma.creativeProfile.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      avatarUrl: true,
      style: true,
      tone: true,
      language: true,
    },
  });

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
