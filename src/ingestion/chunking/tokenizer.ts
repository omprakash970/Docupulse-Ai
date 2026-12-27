import { getEncoding } from "js-tiktoken";

const encoder = getEncoding("cl100k_base");

export const countTokens = (
    text: string
): number => {
    return encoder.encode(text, [], []).length;
};