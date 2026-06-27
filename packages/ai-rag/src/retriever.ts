export interface ChunkResult {
  documentId: string;
  chunkIndex: number;
  content: string;
  score: number;
}

export interface DocumentStore {
  searchEmbedding(
    embedding: number[],
    limit: number,
    tenantKey: string,
  ): Promise<ChunkResult[]>;
}
