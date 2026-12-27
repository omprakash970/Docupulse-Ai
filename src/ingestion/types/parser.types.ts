export interface ParsedPage {
    pageNumber: number;
    content: string;
}

export interface ParsedDocument {
    text: string;
    pages: ParsedPage[];
    pageCount: number;
    characterCount: number;
    wordCount: number;
}
