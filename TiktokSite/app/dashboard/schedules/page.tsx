import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ScheduleList from "./schedule-list";
import { getLang } from "@/lib/i18n-server";


export default async function SchedulesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) redirect("/");

  const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  if (!sub || sub.plan === "free") redirect("/dashboard/settings?upgrade=true");
  const lang = await getLang();

  return (
    <main className="min-h-screen bg-base px-8 pb-16 pt-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-extrabold text-ink-primary">
            {lang === "fr" ? "Mes planifications" : "My schedules"}
          </h1>
        </div>

        <ScheduleList />
      </div>
    </main>
  );
}
