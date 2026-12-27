import { countTokens } from "./tokenizer.js";

import { CHUNK_CONFIG } from "./chunk.config.js";

import type {
    TextChunk,
    ChunkConfig
} from "./chunk.types.js";

import type {
    ParsedPage
} from "../types/parser.types.js";

const separators = [
    /\n(?=#{1,6}\s)/,
    /(?<=\n\n)/,
    /(?<=\n)/,
    /(?<=[.!?])(?=\s)/,
    /(?<=\s)/
];

function splitRecursively(
    text: string,
    maxTokens: number,
    level = 0
): string[] {

    if (!text) {
        return [];
    }

    if (countTokens(text) <= maxTokens) {
        return [text];
    }

    const separator = separators[level];

    if (!separator) {
        const characters = Array.from(text);

        const middle = Math.floor(
            characters.length / 2
        );

        if (middle === 0) {
            throw new Error(
                "Token limit is too small"
            );
        }

        return [
            ...splitRecursively(
                characters.slice(0, middle).join(""),
                maxTokens,
                level
            ),

            ...splitRecursively(
                characters.slice(middle).join(""),
                maxTokens,
                level
            )
        ];
    }

    const parts = text.split(separator);

    const result: string[] = [];

    for (const part of parts) {

        if (!part) continue;

        // Preserve a newline before Markdown headings.
        const value =
            level === 0 && result.length > 0
                ? "\n" + part
                : part;

        result.push(
            ...splitRecursively(
                value,
                maxTokens,
                level + 1
            )
        );
    }

    return result;
}

function getOverlap(
    text: string,
    maxTokens: number
): string {

    if (maxTokens === 0) {
        return "";
    }

    const words = text.split(/(?<=\s)/);

    let overlap = "";

    for (let i = words.length - 1; i >= 0; i--) {

        const candidate = words[i]! + overlap;

        if (countTokens(candidate) > maxTokens) {
            break;
        }

        overlap = candidate;
    }

    return overlap;
}

export const chunkDocument = (
    pages: ParsedPage[],
    source: string,
    config: ChunkConfig = CHUNK_CONFIG
): TextChunk[] => {

    const { chunkSize, chunkOverlap } = config;

    if (
        !Number.isInteger(chunkSize) ||
        !Number.isInteger(chunkOverlap) ||
        chunkSize < 8 ||
        chunkOverlap < 0 ||
        chunkOverlap >= chunkSize
    ) {
        throw new Error("Invalid chunk configuration");
    }

    const chunks: TextChunk[] = [];

    for (const page of pages) {

        if (!page.content.trim()) {
            continue;
        }

        const parts = splitRecursively(
            page.content,
            chunkSize
        );

        let currentChunk = "";

        const saveChunk = () => {

            if (!currentChunk.trim()) {
                return;
            }

            chunks.push({
                content: currentChunk,
                chunkIndex: chunks.length,
                tokenCount: countTokens(currentChunk),

                metadata: {
                    pageNumber: page.pageNumber,
                    source
                }
            });
        };

        for (const part of parts) {

            const candidate = currentChunk + part;

            if (countTokens(candidate) <= chunkSize) {
                currentChunk = candidate;
                continue;
            }

            saveChunk();

            const overlap = getOverlap(
                currentChunk,
                chunkOverlap
            );

            const nextChunk = overlap + part;

            currentChunk =
                countTokens(nextChunk) <= chunkSize
                    ? nextChunk
                    : part;
        }

        saveChunk();
    }

    return chunks;
};