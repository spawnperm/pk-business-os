/** Represents a single search result returned by a DocumentStore query. */
export interface ChunkResult {
  documentId: string;
  chunkIndex: number;
  content: string;
  score: number;
}

/** Represents a single chunk ready for storage in a DocumentStore, including its embedding and tenant identifier. */
export interface StoreChunk {
  documentId: string;
  chunkIndex: number;
  content: string;
  embedding: number[];
  tenantKey: string;
}

/** Defines the persistence contract for storing and searching document embeddings. */
export interface DocumentStore {
  searchEmbedding(
    embedding: number[],
    limit: number,
    tenantKey: string,
  ): Promise<ChunkResult[]>;

  storeEmbedding(
    documentId: string,
    chunkIndex: number,
    content: string,
    embedding: number[],
    tenantKey: string,
  ): Promise<void>;
}
