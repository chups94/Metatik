import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/onboarding";
import ProfilesManager from "./profiles-manager";
import { getLang } from "@/lib/i18n-server";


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

  const fr = (await getLang()) === "fr";

  return (
    <main className="min-h-screen bg-base px-8 pb-16 pt-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-extrabold text-ink-primary">{fr ? "Mes profils créatifs IA" : "My AI creative profiles"}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {fr
              ? "Ces profils guident l'IA pour personnaliser tes vidéos. Tu peux en créer jusqu'à 5 et les sélectionner lors de la génération."
              : "These profiles guide the AI to personalize your videos. You can create up to 5 and pick one when generating."}
          </p>
        </div>
        <ProfilesManager initialProfiles={profiles} />
      </div>
    </main>
  );
}
