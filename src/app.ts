import express from "express";
import cors from "cors";
import helmet from "helmet";
import { clerkMiddleware } from "@clerk/express";
import { env } from "./config/env.js";
import githubRoutes from
        "./modules/github/github.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import { prisma } from "./lib/prisma.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import documentRoutes from "./modules/documents/document.routes.js";
import knowledgeBaseRoutes from "./modules/ knowledge-base/knowledge-base.routes.js"
const app = express();
app.use(clerkMiddleware({
    publishableKey:env.CLERK_PUBLISHABLE_KEY,
    secretKey:env.CLERK_SECRET_KEY
}));

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
app.use("/api/v1/auth", authRoutes);
// Body parsers
app.use(express.json({
    limit: "1mb"
}));

app.use(express.urlencoded({
    extended: true
}));

// Root endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to DocuPulse AI API"
    });
});

// Server health check
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "DocuPulse AI API",
        status: "UP",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});
app.get("/api/v1/health/db", async (req, res) => {
    try {
        const result = await prisma.$queryRaw<
            { extversion: string }[]
        >`
            SELECT extversion
            FROM pg_extension
            WHERE extname = 'vector'
        `;

        const version = result[0]?.extversion;

        return res.status(version ? 200 : 503).json({
            success: Boolean(version),
            database: "Connected",
            pgvector: version ? "Enabled" : "Not installed",
            version
        });

    } catch (error) {
        console.error(error);

        return res.status(503).json({
            success: false,
            message: "Database unavailable"
        });
    }
});
// Route not found
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/knowledge-bases", knowledgeBaseRoutes);


app.use("/api/v1/documents", documentRoutes);

app.use("/api/v1/github", githubRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});



// Global error middleware
app.use(errorMiddleware);

export default app;