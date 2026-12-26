import { env } from "./config/env.js";
import app from "./app.js";
import { prisma } from "./lib/prisma.js";

const server = app.listen(env.PORT, () => {
    console.log("=================================");
    console.log("DocuPulse AI Backend");
    console.log(`Environment: ${env.NODE_ENV}`);
    console.log(`Server: http://localhost:${env.PORT}`);
    console.log("=================================");
});

const shutdown = () => {
    console.log("Shutting down server...");

    server.close(async () => {
        try {
            await prisma.$disconnect();

            console.log("Database disconnected");
            console.log("Server closed successfully");

            process.exit(0);
        } catch (error) {
            console.error(error);
            process.exit(1);
        }
    });
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);