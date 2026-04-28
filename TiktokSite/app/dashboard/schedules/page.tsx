import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ScheduleList from "./schedule-list";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export default async function SchedulesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) redirect("/");

  const sub = await db.subscription.findUnique({ where: { userId: user.id } });
  if (!sub || sub.plan === "free") redirect("/dashboard/settings?upgrade=true");

  return (
    <main className="min-h-screen bg-base px-8 pb-16 pt-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-extrabold text-ink-primary">
            Mes planifications
          </h1>
        </div>

        <ScheduleList />
      </div>
    </main>
  );
}
