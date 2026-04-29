import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateInitialNextRunAt, VALID_FREQUENCIES } from "@/lib/schedule-utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ schedules: [] });

  const schedules = await db.schedule.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ schedules });
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const body = await request.json();
  const { prompt, frequency, time, timezone = "Europe/Paris", previewMode = false, duration = 8, style = null, tone = null, language = "fr", customHashtags = [], creativeProfileId = null } = body;

  if (!prompt || !String(prompt).trim()) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }
  if (!VALID_FREQUENCIES.includes(frequency)) {
    return NextResponse.json({ error: `Invalid frequency. Must be one of: ${VALID_FREQUENCIES.join(", ")}` }, { status: 400 });
  }
  if (!time || !/^\d{2}:\d{2}$/.test(time)) {
    return NextResponse.json({ error: "Invalid time format. Use HH:mm." }, { status: 400 });
  }
  if (![4, 6, 8].includes(Number(duration))) {
    return NextResponse.json({ error: "Duration must be 4, 6 or 8." }, { status: 400 });
  }

  const activeCount = await db.schedule.count({ where: { userId: user.id, active: true } });
  if (activeCount >= 10) {
    return NextResponse.json({ error: "Maximum 10 active schedules per account." }, { status: 400 });
  }

  const nextRunAt = calculateInitialNextRunAt(time, timezone);

  // Validate creativeProfileId ownership if provided
  let resolvedProfileId: string | null = null;
  if (creativeProfileId) {
    const cp = await db.creativeProfile.findUnique({ where: { id: creativeProfileId } });
    if (cp && cp.userId === user.id) resolvedProfileId = creativeProfileId;
  }

  const schedule = await db.schedule.create({
    data: {
      userId: user.id,
      creativeProfileId: resolvedProfileId,
      prompt: String(prompt).trim(),
      frequency,
      time,
      timezone,
      previewMode: Boolean(previewMode),
      duration: Number(duration),
      style: style || null,
      tone: tone || null,
      language: language || "fr",
      customHashtags: Array.isArray(customHashtags) ? JSON.stringify(customHashtags) : null,
      nextRunAt,
    },
  });

  return NextResponse.json({ schedule }, { status: 201 });
}
