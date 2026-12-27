import { PDFParse } from "pdf-parse";
import { readFile } from "node:fs/promises";

import type {
    ParsedDocument
} from "../types/parser.types.js";

import {
    normalizeText
} from "../utils/normalize-text.js";

export const parsePDF = async (
    filePath: string
): Promise<ParsedDocument> => {

    const buffer = await readFile(filePath);

    const parser = new PDFParse({
        data: buffer
    });

    try {
        const result = await parser.getText();

        const pages = result.pages.map(page => ({
            pageNumber: page.num,
            content: normalizeText(page.text)
        }));

        const text = pages
            .map(page => page.content)
            .join("\n\n")
            .trim();

        if (!text) {
            throw new Error("No readable text found in PDF");
        }

        return {
            text,
            pages,
            pageCount: pages.length,
            characterCount: text.length,
            wordCount: text.split(/\s+/).length
        };

    } finally {
        await parser.destroy();
    }
};