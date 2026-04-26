import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import ScheduleList from "./schedule-list";

export default async function SchedulesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <main className="min-h-screen bg-base px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/dashboard" className="text-xs text-ink-muted transition-colors hover:text-ink-primary">
            ← Mes vidéos
          </Link>
          <h1 className="font-display text-2xl font-bold text-ink-primary">Mes planifications</h1>
          <div className="w-24" />
        </div>

        <ScheduleList />
      </div>
    </main>
  );
}
