import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import VideoList from "./video-list";
import PaymentBanner from "./payment-banner";
import { getLang } from "@/lib/i18n-server";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const lang = await getLang();

  return (
    <main className="min-h-screen bg-base px-8 pb-16 pt-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-extrabold text-ink-primary">{lang === "fr" ? "Mes vidéos" : "My videos"}</h1>
        </div>

        <Suspense>
          <PaymentBanner />
        </Suspense>

        <VideoList />
      </div>
    </main>
  );
}
