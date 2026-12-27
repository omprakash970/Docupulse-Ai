import "dotenv/config";

import path from "node:path";

import { prisma } from "../src/lib/prisma.js";

import { parseDocument } from
        "../src/ingestion/document.parser.js";

import { chunkDocument } from
        "../src/ingestion/chunking/recursive.chunker.js";

import { countTokens } from
        "../src/ingestion/chunking/tokenizer.js";

async function main() {

    const document = await prisma.document.findFirst({
        where: {
            type: "PDF"
        },

        orderBy: {
            createdAt: "desc"
        }
    });

    if (!document) {
        throw new Error("No PDF document found");
    }

    const metadata = document.metadata as {
        storedName?: string;
    } | null;

    if (
        !metadata?.storedName ||
        !/^[0-9a-f-]{36}\.pdf$/i.test(metadata.storedName)
    ) {
        throw new Error("Invalid stored filename");
    }

    const filePath = path.resolve(
        "uploads",
        metadata.storedName
    );

    const parsed = await parseDocument(
        filePath,
        document.type
    );

    const start = performance.now();

    const chunks = chunkDocument(
        parsed.pages,
        document.title
    );

    const end = performance.now();

    const totalTokens = chunks.reduce(
        (sum, chunk) => sum + chunk.tokenCount,
        0
    );

    const originalTokens = countTokens(parsed.text);

    console.log("================================");

    console.log("Document:", document.title);

    console.log("Pages:", parsed.pageCount);

    console.log("Original tokens:", originalTokens);

    console.log("Total chunks:", chunks.length);

    console.log("Tokens after chunking:", totalTokens);

    console.log(
        "Average chunk size:",
        chunks.length
            ? Math.round(totalTokens / chunks.length)
            : 0
    );

    console.log(
        "Chunking time:",
        (end - start).toFixed(2),
        "ms"
    );

    console.log("================================");

    console.table(
        chunks.map(chunk => ({
            index: chunk.chunkIndex,
            page: chunk.metadata.pageNumber,
            tokens: chunk.tokenCount,
            characters: chunk.content.length
        }))
    );

    console.log("FIRST CHUNK:");

    console.log(chunks[0]?.content);

    console.log("SECOND CHUNK:");

    console.log(chunks[1]?.content);

    const oversized = chunks.filter(
        chunk => chunk.tokenCount > 400
    );

    console.log("Oversized chunks:", oversized.length);

    if (oversized.length > 0) {
        throw new Error("Chunk size validation failed");
    }

    if (chunks.length === 0) {
        throw new Error("No chunks generated");
    }
}

main()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });