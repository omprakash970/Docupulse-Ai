import { Router } from "express";

import { authMiddleware } from
        "../../middleware/auth.middleware.js";

import { uploadDocument } from
        "../../middleware/upload.middleware.js";

import {
    uploadFile,
    verifyOwnership
} from "./document.controller.js";

const router = Router();

router.post(
    "/:knowledgeBaseId/upload",
    authMiddleware,
    verifyOwnership,
    uploadDocument,
    uploadFile
);

export default router;