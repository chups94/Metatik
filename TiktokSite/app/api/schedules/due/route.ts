import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getValidAccessToken } from "@/lib/tiktok";
import { calculateNextRunAt } from "@/lib/schedule-utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

const MONTHLY_VIDEO_LIMIT = 50;

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const secret = process.env.N8N_API_SECRET;
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  const dueSchedules = await db.schedule.findMany({
    where: { active: true, nextRunAt: { lte: now } },
    include: {
      user: {
        include: { tiktokAccount: true, creativeProfile: true },
      },
    },
  });

  if (dueSchedules.length === 0) {
    return NextResponse.json({ executed: [], count: 0 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://metatik.vercel.app";
  const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;

  const results: { scheduleId: string; videoId: string; skipped?: string }[] = [];

  for (const schedule of dueSchedules) {
    const user = schedule.user;

    // Skip if no TikTok account
    if (!user.tiktokAccount) {
      await db.schedule.update({
        where: { id: schedule.id },
        data: { nextRunAt: calculateNextRunAt(schedule.frequency, schedule.time, schedule.timezone, now) },
      });
      results.push({ scheduleId: schedule.id, videoId: "", skipped: "no_tiktok" });
      continue;
    }

    // Check monthly video limit
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyCount = await prisma.video.count({
      where: { userId: user.id, createdAt: { gte: monthStart } },
    });
    if (monthlyCount >= MONTHLY_VIDEO_LIMIT) {
      results.push({ scheduleId: schedule.id, videoId: "", skipped: "monthly_limit" });
      continue;
    }

    // Get fresh TikTok token
    const tokenResult = await getValidAccessToken(user.clerkUserId);
    if (!tokenResult) {
      results.push({ scheduleId: schedule.id, videoId: "", skipped: "invalid_token" });
      continue;
    }

    const customHashtags: string[] = schedule.customHashtags
      ? (() => { try { return JSON.parse(schedule.customHashtags); } catch { return []; } })()
      : [];

    const creativeProfile = user.creativeProfile;

    // Create Video record
    const video = await prisma.video.create({
      data: {
        userId: user.id,
        tiktokAccountId: user.tiktokAccount.id,
        prompt: schedule.prompt,
        status: "pending",
        duration: schedule.duration,
        style: schedule.style || creativeProfile?.style || null,
        tone: schedule.tone || creativeProfile?.tone || null,
        language: schedule.language || creativeProfile?.language || "fr",
        previewMode: schedule.previewMode,
      },
    });

    const callbackUrl = `${appUrl}/api/videos/${video.id}/callback`;

    // Call n8n webhook
    if (webhookUrl) {
      try {
        const webhookRes = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Webhook-Secret": process.env.N8N_WEBHOOK_SECRET ?? "",
          },
          body: JSON.stringify({
            videoId: video.id,
            prompt: schedule.prompt,
            useDirectApi: !schedule.previewMode,
            previewMode: schedule.previewMode,
            tiktokOpenId: tokenResult.openId,
            tiktokAccessToken: tokenResult.accessToken,
            callbackUrl,
            options: {
              duration: schedule.duration,
              style: schedule.style || creativeProfile?.style || "auto",
              tone: schedule.tone || creativeProfile?.tone || "auto",
              language: schedule.language || creativeProfile?.language || "fr",
              customHashtags,
              creativeProfile: creativeProfile?.description || null,
            },
            message: { text: schedule.prompt },
          }),
          cache: "no-store",
        });

        if (webhookRes.ok) {
          await prisma.video.update({ where: { id: video.id }, data: { status: "generating" } });
        } else {
          await prisma.video.update({ where: { id: video.id }, data: { status: "failed", errorMessage: `Webhook ${webhookRes.status}` } });
        }
      } catch {
        await prisma.video.update({ where: { id: video.id }, data: { status: "failed", errorMessage: "Network error" } });
      }
    }

    // Update schedule timestamps
    await db.schedule.update({
      where: { id: schedule.id },
      data: {
        lastRunAt: now,
        nextRunAt: calculateNextRunAt(schedule.frequency, schedule.time, schedule.timezone, now),
      },
    });

    results.push({ scheduleId: schedule.id, videoId: video.id });
  }

  return NextResponse.json({ executed: results, count: results.length });
}
