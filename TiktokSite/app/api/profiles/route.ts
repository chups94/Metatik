import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PLAN_LIMITS, PlanType } from "@/lib/plans";
import { tr } from "@/lib/i18n-server";


export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ profiles: [] });

  const profiles = await prisma.creativeProfile.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      avatarUrl: true,
      style: true,
      tone: true,
      language: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ profiles });
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  const plan = (sub && sub.plan in PLAN_LIMITS ? sub.plan : "free") as PlanType;
  const limits = PLAN_LIMITS[plan];

  if (!limits.creativeProfile) {
    return NextResponse.json(
      { error: await tr("Profils créatifs réservés aux plans Pro et Business.", "Creative profiles are available on the Pro and Business plans only."), code: "PLAN_UPGRADE" },
      { status: 403 },
    );
  }

  const count = await prisma.creativeProfile.count({ where: { userId: user.id } });
  if (count >= limits.maxProfiles) {
    return NextResponse.json(
      { error: await tr(`Limite de ${limits.maxProfiles} profils atteinte.`, `Limit of ${limits.maxProfiles} profiles reached.`), code: "LIMIT_REACHED" },
      { status: 403 },
    );
  }

  const body = await request.json();
  const name = String(body.name ?? "Mon profil").trim().slice(0, 50) || "Mon profil";
  const description = String(body.description ?? "").trim();
  const avatarUrl: string | null = body.avatarUrl ?? null;
  const style: string | null = body.style || null;
  const tone: string | null = body.tone || null;
  const language: string = body.language || "fr";

  if (!description) {
    return NextResponse.json({ error: await tr("La description est requise.", "A description is required.") }, { status: 400 });
  }

  if (avatarUrl && avatarUrl.length > 960_000) {
    return NextResponse.json({ error: await tr("Avatar trop lourd (max 700KB).", "Avatar too large (max 700KB).") }, { status: 400 });
  }

  const profile = await prisma.creativeProfile.create({
    data: { userId: user.id, name, description, avatarUrl, style, tone, language },
  });

  return NextResponse.json({ profile }, { status: 201 });
}
