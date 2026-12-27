import { prisma } from "../../lib/prisma.js";

import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";

import { DocumentType } from
        "../../generated/prisma/client.js";

const uploadDirectory = path.resolve("uploads");

export const findKnowledgeBase = async (
    knowledgeBaseId: string,
    userId: string
) => {
    return prisma.knowledgeBase.findFirst({
        where: {
            id: knowledgeBaseId,
            userId
        }
    });
};

export const saveDocument = async (
    knowledgeBaseId: string,
    file: Express.Multer.File
) => {
    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    const contentHash = createHash("sha256")
        .update(file.buffer)
        .digest("hex");

    const existingDocument = await prisma.document.findUnique({
        where: {
            knowledgeBaseId_contentHash: {
                knowledgeBaseId,
                contentHash
            }
        }
    });

    if (existingDocument) {
        return null;
    }

    let type: DocumentType;

    switch (extension) {
        case ".pdf":
            type = DocumentType.PDF;
            break;

        case ".md":
            type = DocumentType.MARKDOWN;
            break;

        case ".txt":
            type = DocumentType.TXT;
            break;

        default:
            throw new Error("Unsupported file");
    }

    await mkdir(uploadDirectory, {
        recursive: true
    });

    const storedName = `${randomUUID()}${extension}`;

    const filePath = path.join(
        uploadDirectory,
        storedName
    );

    await writeFile(filePath, file.buffer);

    try {
        return await prisma.document.create({
            data: {
                title: file.originalname,
                type,
                fileSize: file.size,
                contentHash,
                knowledgeBaseId,
                status: "PENDING",

                metadata: {
                    storedName,
                    mimeType: file.mimetype
                }
            }
        });
    } catch (error) {
        await unlink(filePath).catch(() => {});

        if (
            error instanceof Error &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return null;
        }

        throw error;
    }
};