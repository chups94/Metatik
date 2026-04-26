import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateInitialNextRunAt } from "@/lib/schedule-utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const schedule = await db.schedule.findUnique({ where: { id } });
  if (!schedule || schedule.userId !== user.id) {
    return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
  }

  const newActive = !schedule.active;

  const updated = await db.schedule.update({
    where: { id },
    data: {
      active: newActive,
      ...(newActive ? { nextRunAt: calculateInitialNextRunAt(schedule.time, schedule.timezone) } : {}),
    },
  });

  return NextResponse.json({ schedule: updated });
}
