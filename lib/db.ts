import { Pool } from "pg";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
  prismaPgAdapter?: PrismaPg;
  prismaPgPool?: Pool;
};

function getConnectionString() {
  const configuredUrl = process.env.DATABASE_URL;
  if (!configuredUrl) {
    throw new Error("DATABASE_URL is not configured. Add the Neon connection string to the environment.");
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.");
  }

  if (url.hostname.endsWith(".neon.tech") && !url.hostname.includes("-pooler.")) {
    throw new Error("Runtime DATABASE_URL must use the pooled Neon hostname ending in -pooler.");
  }

  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

function getPrismaClient() {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const pool = globalForPrisma.prismaPgPool ?? new Pool({
    connectionString: getConnectionString(),
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
  const adapter = globalForPrisma.prismaPgAdapter ?? new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  globalForPrisma.prismaPgPool = pool;
  globalForPrisma.prismaPgAdapter = adapter;
  globalForPrisma.prisma = client;
  return client;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrismaClient();
    const value = Reflect.get(client, property, client) as unknown;
    return typeof value === "function" ? value.bind(client) : value;
  },
});