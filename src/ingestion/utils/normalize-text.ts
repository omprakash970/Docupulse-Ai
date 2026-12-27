export const normalizeText = (text: string): string => {
    return text
        .replace(/\r\n?/g, "\n")
        .replace(/\u0000/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
};