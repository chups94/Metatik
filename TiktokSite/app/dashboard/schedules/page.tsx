import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ScheduleList from "./schedule-list";

export default async function SchedulesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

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
