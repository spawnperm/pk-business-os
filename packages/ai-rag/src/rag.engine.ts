import type { AiGateway } from 'ai-core';
import type { ChatMessage } from 'ai-core';
import type { Embedder } from './embedder.ts';
import type { DocumentStore, ChunkResult } from './retriever.ts';
import type { Chunk } from './chunker.ts';
import { chunkText } from './chunker.ts';

export class RagEngine {
  private gateway: AiGateway;
  private store: DocumentStore;
  private embedder?: Embedder;

  constructor(gateway: AiGateway, store: DocumentStore, embedder?: Embedder) {
    this.gateway = gateway;
    this.store = store;
    this.embedder = embedder;
  }

  setEmbedder(embedder: Embedder): void {
    this.embedder = embedder;
  }

  async ingestDocument(documentId: string, text: string, tenantKey: string): Promise<Chunk[]> {
    if (!this.embedder) throw new Error('Embedder not set');
    const chunks = chunkText(text);
    const embeddings = await this.embedder.embedBatch(chunks.map((c) => c.content));
    return chunks;
  }

  async query(question: string, tenantKey: string, topK = 5): Promise<{ context: string; results: ChunkResult[] }> {
    if (!this.embedder) throw new Error('Embedder not set');
    const embedding = await this.embedder.embed(question);
    const results = await this.store.searchEmbedding(embedding, topK, tenantKey);
    const context = results.map((r) => r.content).join('\n\n');
    return { context, results };
  }

  async answer(question: string, tenantKey: string): Promise<string> {
    const { context } = await this.query(question, tenantKey);
    const messages: ChatMessage[] = [
      { role: 'system', content: 'You are a helpful assistant. Answer the question based on the provided context.' },
      { role: 'user', content: `Context:\n${context}\n\nQuestion: ${question}` },
    ];
    return this.gateway.complete({ model: '', messages });
  }
}
