import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";

const connectionUrl = new URL(env.DATABASE_URL);
const sslMode = connectionUrl.searchParams.get("sslmode");

if (sslMode === "prefer" || sslMode === "require" || sslMode === "verify-ca") {
    connectionUrl.searchParams.set("sslmode", "verify-full");
}

const adapter = new PrismaPg({
    connectionString: connectionUrl.toString()
});

export const prisma = new PrismaClient({
    adapter,

    log: env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"]
});