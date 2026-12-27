import { Router } from "express";

import { authMiddleware } from
        "../../middleware/auth.middleware.js";

import { verifyOwnership } from
        "../documents/document.controller.js";

import { importGitHub } from
        "./github.controller.js";

const router = Router();

router.post(
    "/:knowledgeBaseId/import",
    authMiddleware,
    verifyOwnership,
    importGitHub
);

export default router;