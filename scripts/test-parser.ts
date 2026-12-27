import "dotenv/config";

import path from "node:path";

import { prisma } from "../src/lib/prisma.js";

import { parseDocument } from
        "../src/ingestion/document.parser.js";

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

    if (!metadata?.storedName) {
        throw new Error("Stored filename missing");
    }

    if (
        !/^[0-9a-f-]{36}\.pdf$/i.test(metadata.storedName)
    ) {
        throw new Error("Invalid stored filename");
    }

    const filePath = path.resolve(
        "uploads",
        metadata.storedName
    );

    console.log("Parsing:", document.title);

    const start = performance.now();

    const result = await parseDocument(
        filePath,
        document.type
    );

    const end = performance.now();

    console.log("==============================");

    console.log("Pages:", result.pageCount);

    console.log("Characters:", result.characterCount);

    console.log("Words:", result.wordCount);

    console.log(
        "Parsing time:",
        (end - start).toFixed(2),
        "ms"
    );

    console.log("==============================");

    console.log("First 1000 characters:");

    console.log(result.text.slice(0, 1000));

    console.log("==============================");

    console.log("First page preview:");

    console.log(result.pages[0]?.content.slice(0, 500));
}

main()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });