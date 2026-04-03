import { prisma } from "@/lib/prisma";

type EnsureUserInput = {
  clerkUserId: string;
  email: string;
};

type ZernioCreateProfileResponse = {
  profileId?: string;
  id?: string;
};

async function createZernioProfile(email: string): Promise<string> {
  const apiKey = process.env.ZERNIO_API_KEY;

  if (!apiKey) {
    throw new Error("ZERNIO_API_KEY is missing.");
  }

  const response = await fetch("https://zernio.com/api/v1/profiles", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ email }),
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Zernio profile creation failed: ${response.status} ${text}`);
  }

  const data = (await response.json()) as ZernioCreateProfileResponse;
  const profileId = data.profileId ?? data.id;

  if (!profileId) {
    throw new Error("Zernio profile response did not include profileId.");
  }

  return profileId;
}

export async function ensureUserWithZernioProfile(input: EnsureUserInput) {
  const existing = await prisma.user.findUnique({
    where: { clerkUserId: input.clerkUserId },
  });

  if (existing?.zernioProfileId) {
    return existing;
  }

  if (existing && !existing.zernioProfileId) {
    const profileId = await createZernioProfile(input.email);
    return prisma.user.update({
      where: { id: existing.id },
      data: {
        email: input.email,
        zernioProfileId: profileId,
      },
    });
  }

  const profileId = await createZernioProfile(input.email);

  return prisma.user.create({
    data: {
      clerkUserId: input.clerkUserId,
      email: input.email,
      zernioProfileId: profileId,
    },
  });
}
