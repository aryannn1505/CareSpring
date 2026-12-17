import { PrismaClient } from "@prisma/client";

// In development, Next.js reloads files often. Without this trick we would
// create a new database connection on every reload and quickly run out.
// So we keep ONE PrismaClient on the global object and reuse it.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
