import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateInitialNextRunAt, VALID_FREQUENCIES } from "@/lib/schedule-utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

async function getOwnedSchedule(id: string, clerkUserId: string) {
  const user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) return null;
  const schedule = await db.schedule.findUnique({ where: { id } });
  if (!schedule || schedule.userId !== user.id) return null;
  return schedule;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const schedule = await getOwnedSchedule(id, userId);
  if (!schedule) return NextResponse.json({ error: "Schedule not found." }, { status: 404 });

  const body = await request.json();
  const { prompt, frequency, time, timezone, previewMode, duration, style, tone, language, customHashtags, creativeProfileId } = body;

  if (prompt !== undefined && !String(prompt).trim()) {
    return NextResponse.json({ error: "Prompt cannot be empty." }, { status: 400 });
  }
  if (frequency !== undefined && !VALID_FREQUENCIES.includes(frequency)) {
    return NextResponse.json({ error: `Invalid frequency.` }, { status: 400 });
  }
  if (time !== undefined && !/^\d{2}:\d{2}$/.test(time)) {
    return NextResponse.json({ error: "Invalid time format. Use HH:mm." }, { status: 400 });
  }
  if (duration !== undefined && ![4, 6, 8].includes(Number(duration))) {
    return NextResponse.json({ error: "Duration must be 4, 6 or 8." }, { status: 400 });
  }

  const newTime = time ?? schedule.time;
  const newTimezone = timezone ?? schedule.timezone;
  const newFrequency = frequency ?? schedule.frequency;
  const recalculate = time !== undefined || timezone !== undefined || frequency !== undefined;

  void newFrequency; // used only for type inference above

  // Resolve creativeProfileId ownership
  let resolvedProfileId: string | null | undefined = undefined;
  if (creativeProfileId !== undefined) {
    if (creativeProfileId === null || creativeProfileId === "") {
      resolvedProfileId = null;
    } else {
      const user2 = await prisma.user.findUnique({ where: { clerkUserId: userId } });
      if (user2) {
        const cp = await db.creativeProfile.findUnique({ where: { id: creativeProfileId } });
        resolvedProfileId = (cp && cp.userId === user2.id) ? creativeProfileId : null;
      }
    }
  }

  const updated = await db.schedule.update({
    where: { id },
    data: {
      ...(prompt !== undefined ? { prompt: String(prompt).trim() } : {}),
      ...(frequency !== undefined ? { frequency } : {}),
      ...(time !== undefined ? { time } : {}),
      ...(timezone !== undefined ? { timezone } : {}),
      ...(previewMode !== undefined ? { previewMode: Boolean(previewMode) } : {}),
      ...(duration !== undefined ? { duration: Number(duration) } : {}),
      ...(style !== undefined ? { style: style || null } : {}),
      ...(tone !== undefined ? { tone: tone || null } : {}),
      ...(language !== undefined ? { language } : {}),
      ...(customHashtags !== undefined
        ? { customHashtags: Array.isArray(customHashtags) ? JSON.stringify(customHashtags) : null }
        : {}),
      ...(resolvedProfileId !== undefined ? { creativeProfileId: resolvedProfileId } : {}),
      ...(recalculate ? { nextRunAt: calculateInitialNextRunAt(newTime, newTimezone) } : {}),
    },
  });

  return NextResponse.json({ schedule: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const schedule = await getOwnedSchedule(id, userId);
  if (!schedule) return NextResponse.json({ error: "Schedule not found." }, { status: 404 });

  await db.schedule.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
