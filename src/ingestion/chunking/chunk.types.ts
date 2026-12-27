export interface ChunkConfig {
    chunkSize: number;
    chunkOverlap: number;
}

export interface TextChunk {
    content: string;
    chunkIndex: number;
    tokenCount: number;

    metadata: {
        pageNumber: number;
        source: string;
    };
}