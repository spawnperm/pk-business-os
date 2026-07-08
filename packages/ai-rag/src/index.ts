/**
 * ai-rag — A minimal retrieval-augmented generation library.
 *
 * Provides document chunking, OpenAI-based embedding, vector-store search,
 * and an engine that ties them together with an LLM gateway.
 */
export { RagEngine } from './rag.engine';
export { chunkText } from './chunker';
export { OpenAIEmbedder } from './embedder';
export type { Embedder } from './embedder';
export type { DocumentStore, ChunkResult } from './retriever';
export type { Chunk } from './chunker';
