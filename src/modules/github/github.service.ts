import { createHash } from "node:crypto";

import { prisma } from "../../lib/prisma.js";

import { loadGitHubRepository } from
        "../../ingestion/github/github.loader.js";

export const importRepository = async (
    knowledgeBaseId: string,
    repositoryUrl: string
) => {

    const repository = await loadGitHubRepository(
        repositoryUrl
    );

    let imported = 0;
    let updated = 0;
    let skipped = 0;

    for (const file of repository.files) {

        const sourceKey =
            `${repository.repository.toLowerCase()}:${file.path}`;

        const contentHash = createHash("sha256")
            .update(sourceKey)
            .update("\0")
            .update(file.content)
            .digest("hex");

        const existing = await prisma.document.findUnique({
            where: {
                knowledgeBaseId_sourceKey: {
                    knowledgeBaseId,
                    sourceKey
                }
            }
        });

        if (existing?.contentHash === contentHash) {
            skipped++;
            continue;
        }

        const metadata = {
            repository: repository.repository,
            branch: repository.branch,
            path: file.path,
            commitSha: file.commitSha,
            blobSha: file.blobSha
        };

        if (existing) {

            await prisma.$transaction([

                prisma.chunk.deleteMany({
                    where: {
                        documentId: existing.id
                    }
                }),

                prisma.document.update({
                    where: {
                        id: existing.id
                    },

                    data: {
                        rawContent: file.content,
                        contentHash,
                        fileSize: file.size,
                        sourceUrl: file.sourceUrl,
                        metadata,
                        status: "PENDING",
                        error: null
                    }
                }),

                prisma.knowledgeBase.update({
                    where: {
                        id: knowledgeBaseId
                    },

                    data: {
                        indexVersion: {
                            increment: 1
                        }
                    }
                })
            ]);

            updated++;

        } else {

            await prisma.document.create({
                data: {
                    title: file.path,
                    type: "GITHUB",
                    status: "PENDING",
                    sourceUrl: file.sourceUrl,
                    sourceKey,
                    rawContent: file.content,
                    contentHash,
                    fileSize: file.size,
                    knowledgeBaseId,
                    metadata
                }
            });

            imported++;
        }
    }

    return {
        repository: repository.repository,
        branch: repository.branch,
        commitSha: repository.commitSha,
        totalFiles: repository.files.length,
        imported,
        updated,
        skipped,
        excludedByLoader: repository.skippedFiles
    };
};