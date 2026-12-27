import type {
    Request,
    Response,
    NextFunction
} from "express";

import { z } from "zod";
import path from "node:path";

import * as service from "./document.service.js";

export const verifyOwnership = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const id = z.string().uuid().safeParse(
        req.params.knowledgeBaseId
    );

    if (!id.success) {
        return res.status(400).json({
            success: false,
            message: "Invalid knowledge base ID"
        });
    }

    const knowledgeBase = await service.findKnowledgeBase(
        id.data,
        req.currentUser!.id
    );

    if (!knowledgeBase) {
        return res.status(404).json({
            success: false,
            message: "Knowledge base not found"
        });
    }

    res.locals.knowledgeBaseId = knowledgeBase.id;

    next();
};

export const uploadFile = async (
    req: Request,
    res: Response
) => {
    const file = req.file;

    if (!file || file.size === 0) {
        return res.status(400).json({
            success: false,
            message: "Please upload a non-empty file"
        });
    }

    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    if (extension === ".pdf") {
        const header = file.buffer
            .subarray(0, 5)
            .toString("ascii");

        if (header !== "%PDF-") {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF header"
            });
        }
    } else {
        try {
            new TextDecoder("utf-8", {
                fatal: true
            }).decode(file.buffer);

            if (file.buffer.includes(0)) {
                throw new Error("Binary content");
            }
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid UTF-8 text file"
            });
        }
    }

    const document = await service.saveDocument(
        res.locals.knowledgeBaseId,
        file
    );

    if (!document) {
        return res.status(409).json({
            success: false,
            message: "Document already exists"
        });
    }

    return res.status(201).json({
        success: true,
        message: "Document uploaded successfully",
        data: {
            id: document.id,
            title: document.title,
            type: document.type,
            status: document.status,
            fileSize: document.fileSize
        }
    });
};