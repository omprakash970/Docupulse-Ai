import { prisma } from "../../lib/prisma.js";

import type {
    CreateKnowledgeBaseInput,
    UpdateKnowledgeBaseInput
} from "./knowledge-base.schema.js";

export const createKnowledgeBase = async (
    userId: string,
    data: CreateKnowledgeBaseInput
) => {
    return prisma.knowledgeBase.create({
        data: {
            name: data.name,
            description: data.description,
            userId
        }
    });
};

export const getKnowledgeBases = async (
    userId: string
) => {
    return prisma.knowledgeBase.findMany({
        where: {
            userId
        },
        include: {
            _count: {
                select: {
                    documents: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

export const getKnowledgeBaseById = async (
    id: string,
    userId: string
) => {
    return prisma.knowledgeBase.findFirst({
        where: {
            id,
            userId
        }
    });
};

export const updateKnowledgeBase = async (
    id: string,
    userId: string,
    data: UpdateKnowledgeBaseInput
) => {
    const records =
        await prisma.knowledgeBase.updateManyAndReturn({
            where: {
                id,
                userId
            },
            data
        });

    return records[0] ?? null;
};

export const deleteKnowledgeBase = async (
    id: string,
    userId: string
) => {
    return prisma.knowledgeBase.deleteMany({
        where: {
            id,
            userId
        }
    });
};