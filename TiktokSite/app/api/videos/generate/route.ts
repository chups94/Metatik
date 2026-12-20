import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getValidAccessToken } from "@/lib/tiktok";
import { PLAN_LIMITS, PlanType, nextMonthStart } from "@/lib/plans";
import { tr } from "@/lib/i18n-server";


type SubData = {
  id: string;
  plan: string;
  videosUsedThisMonth: number;
  quotaResetAt: Date;
  bonusVideos: number;
};

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const prompt = String(body.prompt ?? "").trim();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  const duration = Number(body.duration) || 8;
  const style: string | null = body.style || null;
  const tone: string | null = body.tone || null;
  const language: string = body.language || "fr";
  const customHashtags: string[] = Array.isArray(body.customHashtags) ? body.customHashtags : [];
  const previewMode: boolean = Boolean(body.previewMode);
  const creativeProfileId: string | null = body.creativeProfileId || null;

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: { tiktokAccount: true },
  });

  if (!user?.tiktokAccount) {
    return NextResponse.json(
      { error: await tr("Aucun compte TikTok lié. Connecte d'abord ton compte TikTok.", "No TikTok account linked. Please connect your TikTok account first."), code: "NO_TIKTOK" },
      { status: 400 },
    );
  }

  // ── Quota check ──────────────────────────────────────────
  const now = new Date();

  const rawSub = (await prisma.subscription.findUnique({ where: { userId: user.id } })) as SubData | null;
  const createdSub: SubData = rawSub ?? ((await prisma.subscription.create({
    data: {
      userId: user.id,
      plan: "free",
      videosUsedThisMonth: 0,
      quotaResetAt: nextMonthStart(),
      bonusVideos: 0,
    },
  })) as SubData);

  const sub: SubData = now >= new Date(createdSub.quotaResetAt)
    ? ((await prisma.subscription.update({
        where: { id: createdSub.id },
        data: { videosUsedThisMonth: 0, quotaResetAt: nextMonthStart() },
      })) as SubData)
    : createdSub;

  const plan = (sub.plan in PLAN_LIMITS ? sub.plan : "free") as PlanType;
  const limits = PLAN_LIMITS[plan];

  if (duration > limits.maxDuration) {
    return NextResponse.json(
      { error: await tr(`Ton plan ${plan} limite la durée à ${limits.maxDuration}s.`, `Your ${plan} plan limits videos to ${limits.maxDuration}s.`), code: "DURATION_EXCEEDED" },
      { status: 403 },
    );
  }

  const available = limits.videosPerMonth - sub.videosUsedThisMonth + sub.bonusVideos;
  if (available <= 0) {
    return NextResponse.json(
      { error: await tr("Quota dépassé. Upgrade ton plan ou achète un pack.", "Quota reached. Upgrade your plan or buy a pack."), code: "QUOTA_EXCEEDED" },
      { status: 403 },
    );
  }
  // ─────────────────────────────────────────────────────────

  // Resolve creative profile: by explicit ID (ownership check) or skip
  type ProfileShape = { description: string | null; style: string | null; tone: string | null; language: string };
  let profile: ProfileShape | null = null;
  if (creativeProfileId) {
    const found = await prisma.creativeProfile.findUnique({ where: { id: creativeProfileId } });
    if (found && found.userId === user.id) {
      profile = found as ProfileShape;
    }
  }

  const tokenResult = await getValidAccessToken(userId);
  if (!tokenResult) {
    return NextResponse.json(
      { error: await tr("Impossible de récupérer un jeton TikTok valide. Relie ton compte.", "Could not retrieve a valid TikTok token. Please re-link your account."), code: "TOKEN_ERROR" },
      { status: 400 },
    );
  }

  const video = await prisma.video.create({
    data: {
      userId: user.id,
      tiktokAccountId: user.tiktokAccount.id,
      creativeProfileId: (creativeProfileId && profile) ? creativeProfileId : null,
      prompt,
      status: "pending",
      duration,
      style: style || profile?.style || null,
      tone: tone || profile?.tone || null,
      language: language || profile?.language || "fr",
      previewMode,
    },
  });

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    `https://${request.headers.get("host")}`;

  const callbackUrl = `${appUrl}/api/videos/${video.id}/callback`;

  const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    await prisma.video.update({
      where: { id: video.id },
      data: { status: "failed", errorMessage: "Webhook URL not configured." },
    });
    return NextResponse.json({ error: "Generation pipeline not configured." }, { status: 500 });
  }

  try {
    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": process.env.N8N_WEBHOOK_SECRET ?? "",
      },
      body: JSON.stringify({
        videoId: video.id,
        prompt,
        useDirectApi: !previewMode,
        previewMode,
        tiktokOpenId: tokenResult.openId,
        tiktokAccessToken: tokenResult.accessToken,
        callbackUrl,
        options: {
          duration,
          style: style || profile?.style || "auto",
          tone: tone || profile?.tone || "auto",
          language: language || profile?.language || "fr",
          customHashtags,
          creativeProfile: profile?.description || null,
        },
        message: { text: prompt },
      }),
      cache: "no-store",
    });

    if (!webhookResponse.ok) {
      await prisma.video.update({
        where: { id: video.id },
        data: { status: "failed", errorMessage: `Webhook failed: ${webhookResponse.status}` },
      });
      return NextResponse.json({ error: "Failed to trigger generation pipeline." }, { status: 502 });
    }
  } catch {
    await prisma.video.update({
      where: { id: video.id },
      data: { status: "failed", errorMessage: "Network error reaching n8n." },
    });
    return NextResponse.json({ error: "Could not reach the generation pipeline." }, { status: 502 });
  }

  await prisma.video.update({
    where: { id: video.id },
    data: { status: "generating" },
  });

  return NextResponse.json({ videoId: video.id, status: "generating" });
}
