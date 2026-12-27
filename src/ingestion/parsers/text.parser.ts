import { readFile } from "node:fs/promises";

import type {
    ParsedDocument
} from "../types/parser.types.js";

import {
    normalizeText
} from "../utils/normalize-text.js";

export const parseText = async (
    filePath: string
): Promise<ParsedDocument> => {

    const rawText = await readFile(
        filePath,
        "utf-8"
    );

    const text = normalizeText(rawText);

    if (!text) {
        throw new Error("Empty text document");
    }

    return {
        text,

        pages: [
            {
                pageNumber: 1,
                content: text
            }
        ],

        pageCount: 1,
        characterCount: text.length,
        wordCount: text.split(/\s+/).length
    };
};