import type {
    Request,
    Response,
    NextFunction
} from "express";

import { z } from "zod";

import { importRepository } from
        "./github.service.js";

import { parseGitHubUrl } from
        "../../ingestion/github/github.utils.js";

const githubSchema = z.object({
    repositoryUrl: z.string().url()
}).strict();

export const importGitHub = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const parsed = githubSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            message: "Invalid repository URL"
        });
    }

    const { repositoryUrl } = parsed.data;

    try {
        parseGitHubUrl(repositoryUrl);
    } catch {
        return res.status(400).json({
            success: false,
            message: "Enter a valid GitHub repository URL"
        });
    }

    try {
        const result = await importRepository(
            res.locals.knowledgeBaseId,
            repositoryUrl
        );

        return res.status(200).json({
            success: true,
            message: "Repository processed successfully",
            data: result
        });

    } catch (error) {

        if (
            typeof error === "object" &&
            error !== null &&
            "status" in error
        ) {
            if (error.status === 404) {
                return res.status(404).json({
                    success: false,
                    message: "Repository not found or private"
                });
            }

            if (
                error.status === 403 ||
                error.status === 429
            ) {
                return res.status(503).json({
                    success: false,
                    message: "GitHub API access limited"
                });
            }
        }

        next(error);
    }
};