import type { Request, Response } from "express";

import * as service from "./knowledge-base.service.js";

import {
    createKnowledgeBaseSchema,
    updateKnowledgeBaseSchema,
    knowledgeBaseIdSchema
} from "./knowledge-base.schema.js";

export const create = async (
    req: Request,
    res: Response
) => {
    const parsed = createKnowledgeBaseSchema.safeParse(
        req.body
    );

    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            errors: parsed.error.issues
        });
    }

    const data = await service.createKnowledgeBase(
        req.currentUser!.id,
        parsed.data
    );

    return res.status(201).json({
        success: true,
        message: "Knowledge base created",
        data
    });
};

export const getAll = async (
    req: Request,
    res: Response
) => {
    const data = await service.getKnowledgeBases(
        req.currentUser!.id
    );

    return res.status(200).json({
        success: true,
        data
    });
};

export const getById = async (
    req: Request,
    res: Response
) => {
    const id = knowledgeBaseIdSchema.safeParse(
        req.params.id
    );

    if (!id.success) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }

    const data = await service.getKnowledgeBaseById(
        id.data,
        req.currentUser!.id
    );

    if (!data) {
        return res.status(404).json({
            success: false,
            message: "Knowledge base not found"
        });
    }

    return res.status(200).json({
        success: true,
        data
    });
};

export const update = async (
    req: Request,
    res: Response
) => {
    const id = knowledgeBaseIdSchema.safeParse(
        req.params.id
    );

    const body = updateKnowledgeBaseSchema.safeParse(
        req.body
    );

    if (!id.success || !body.success) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID or request body"
        });
    }

    const data = await service.updateKnowledgeBase(
        id.data,
        req.currentUser!.id,
        body.data
    );

    if (!data) {
        return res.status(404).json({
            success: false,
            message: "Knowledge base not found"
        });
    }

    return res.status(200).json({
        success: true,
        message: "Knowledge base updated",
        data
    });
};

export const remove = async (
    req: Request,
    res: Response
) => {
    const id = knowledgeBaseIdSchema.safeParse(
        req.params.id
    );

    if (!id.success) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }

    const result = await service.deleteKnowledgeBase(
        id.data,
        req.currentUser!.id
    );

    if (result.count === 0) {
        return res.status(404).json({
            success: false,
            message: "Knowledge base not found"
        });
    }

    return res.status(200).json({
        success: true,
        message: "Knowledge base deleted"
    });
};