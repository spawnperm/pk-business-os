import type { AiGateway } from 'ai-core';
import type { ChatMessage } from 'ai-core';
import type { Embedder } from './embedder';
import type { DocumentStore, ChunkResult } from './retriever';
import type { Chunk } from './chunker';
import { chunkText } from './chunker';

/** Orchestrates retrieval-augmented generation: ingest, query, and answer using an LLM gateway. */
export class RagEngine {
  private gateway: AiGateway;
  private store: DocumentStore;
  private embedder?: Embedder;

  /**
   * @param gateway - The AI gateway used for final answer generation.
   * @param store - The document store for embedding persistence and search.
   * @param embedder - Optional embedder; must be set before ingest/query/answer if not provided here.
   */
  constructor(gateway: AiGateway, store: DocumentStore, embedder?: Embedder) {
    this.gateway = gateway;
    this.store = store;
    this.embedder = embedder;
  }

  /**
   * Sets or replaces the embedder used for generating vector embeddings.
   * @param embedder - The embedder instance to use.
   */
  setEmbedder(embedder: Embedder): void {
    this.embedder = embedder;
  }

  /**
   * Splits a document into chunks, embeds each chunk, and stores them in the document store.
   * @param documentId - Unique identifier for the document.
   * @param text - Full document text to ingest.
   * @param tenantKey - Tenant identifier for multi-tenant isolation.
   * @returns The generated chunks.
   * @throws If no embedder has been set.
   */
  async ingestDocument(documentId: string, text: string, tenantKey: string): Promise<Chunk[]> {
    if (!this.embedder) throw new Error('Embedder not set');
    const chunks = chunkText(text);
    const embeddings = await this.embedder.embedBatch(chunks.map((c) => c.content));
    for (let i = 0; i < chunks.length; i++) {
      await this.store.storeEmbedding(
        documentId,
        chunks[i].index,
        chunks[i].content,
        embeddings[i] ?? [],
        tenantKey,
      );
    }
    return chunks;
  }

  /**
   * Finds the most relevant document chunks for a question using vector similarity.
   * @param question - The query text to search against.
   * @param tenantKey - Tenant identifier for multi-tenant isolation.
   * @param topK - Number of top results to return (default 5).
   * @returns Concatenated context string and the raw search results.
   * @throws If no embedder has been set.
   */
  async query(question: string, tenantKey: string, topK = 5): Promise<{ context: string; results: ChunkResult[] }> {
    if (!this.embedder) throw new Error('Embedder not set');
    const embedding = await this.embedder.embed(question);
    const results = await this.store.searchEmbedding(embedding, topK, tenantKey);
    const context = results.map((r) => r.content).join('\n\n');
    return { context, results };
  }

  /**
   * Answers a question by retrieving context and sending it to the LLM gateway.
   * @param question - The question to answer.
   * @param tenantKey - Tenant identifier for multi-tenant isolation.
   * @returns The generated answer string, or a fallback if no relevant documents were found.
   */
  async answer(question: string, tenantKey: string): Promise<string> {
    const { context } = await this.query(question, tenantKey);
    if (!context) return 'No relevant documents found.';
    const messages: ChatMessage[] = [
      { role: 'system', content: 'You are a helpful assistant. Answer the question based on the provided context.' },
      { role: 'user', content: `Context:\n${context}\n\nQuestion: ${question}` },
    ];
    return this.gateway.complete({ messages });
  }
}
