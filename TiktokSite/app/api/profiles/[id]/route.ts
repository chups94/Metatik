import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { tr } from "@/lib/i18n-server";


async function getOwnedProfile(id: string, clerkUserId: string) {
  const user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) return null;
  const profile = await prisma.creativeProfile.findUnique({ where: { id } });
  if (!profile || profile.userId !== user.id) return null;
  return profile;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const profile = await getOwnedProfile(id, userId);
  if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 404 });

  return NextResponse.json({ profile });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const profile = await getOwnedProfile(id, userId);
  if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 404 });

  const body = await request.json();
  const { name, description, avatarUrl, style, tone, language } = body;

  if (description !== undefined && !String(description).trim()) {
    return NextResponse.json({ error: await tr("La description ne peut pas être vide.", "The description can't be empty.") }, { status: 400 });
  }

  if (avatarUrl !== undefined && avatarUrl !== null && avatarUrl.length > 960_000) {
    return NextResponse.json({ error: await tr("Avatar trop lourd (max 700KB).", "Avatar too large (max 700KB).") }, { status: 400 });
  }

  const updated = await prisma.creativeProfile.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name: String(name).trim().slice(0, 50) || "Mon profil" } : {}),
      ...(description !== undefined ? { description: String(description).trim() } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
      ...(style !== undefined ? { style: style || null } : {}),
      ...(tone !== undefined ? { tone: tone || null } : {}),
      ...(language !== undefined ? { language } : {}),
    },
  });

  return NextResponse.json({ profile: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const profile = await getOwnedProfile(id, userId);
  if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 404 });

  await prisma.creativeProfile.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
