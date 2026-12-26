import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(8080),

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    DATABASE_URL: z.string().url(),

    DIRECT_URL: z.string().url(),

    CLERK_PUBLISHABLE_KEY: z.string().min(1),

    CLERK_SECRET_KEY: z.string().min(1)
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error("Invalid environment variables");
    console.error(parsedEnv.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = parsedEnv.data;