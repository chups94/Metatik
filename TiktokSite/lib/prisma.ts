import { PrismaClient } from "@prisma/client";

declare global {
  // Keep Prisma singleton during hot-reload in development.
  var prismaGlobal: PrismaClient | undefined;
}

export const prisma = global.prismaGlobal ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prismaGlobal = prisma;
}
