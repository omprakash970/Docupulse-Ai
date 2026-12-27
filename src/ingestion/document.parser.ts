import { DocumentType } from
        "../generated/prisma/client.js";

import { parsePDF } from
        "./parsers/pdf.parser.js";

import { parseText } from
        "./parsers/text.parser.js";

import { parseMarkdown } from
        "./parsers/markdown.parser.js";

import type { ParsedDocument } from
        "./types/parser.types.js";

export const parseDocument = async (
    filePath: string,
    type: DocumentType
): Promise<ParsedDocument> => {

    switch (type) {

        case DocumentType.PDF:
            return parsePDF(filePath);

        case DocumentType.TXT:
            return parseText(filePath);

        case DocumentType.MARKDOWN:
            return parseMarkdown(filePath);

        default:
            throw new Error(
                "Unsupported document type"
            );
    }
};