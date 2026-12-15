import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createNoDbProxy(): any {
  return new Proxy(
    {},
    {
      get() {
        return createNoDbProxy();
      },
      apply() {
        throw new Error("NO_DATABASE_URL");
      },
    },
  );
}

export const db = process.env.DATABASE_URL
  ? globalForPrisma.prisma ??
    new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    })
  : (createNoDbProxy() as any);

if (process.env.NODE_ENV !== "production" && process.env.DATABASE_URL) {
  globalForPrisma.prisma = db as PrismaClient;
}
