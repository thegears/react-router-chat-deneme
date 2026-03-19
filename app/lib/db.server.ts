import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaBetterSqlite3({ url: "file:./prisma/dev.db" });

const prisma = new PrismaClient({ adapter });

declare global {
  var prisma: undefined | PrismaClient;
}

export const db = globalThis.prisma ?? prisma;

if (process.env.NODE_ENV !== "production") globalThis.prisma = db;
