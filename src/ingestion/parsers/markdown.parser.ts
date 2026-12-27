import { parseText } from "./text.parser.js";

import type {
    ParsedDocument
} from "../types/parser.types.js";

export const parseMarkdown = async (
    filePath: string
): Promise<ParsedDocument> => {

    return parseText(filePath);

};