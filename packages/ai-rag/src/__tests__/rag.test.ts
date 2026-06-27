import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { chunkText } from '../chunker.ts';
import { RagEngine } from '../rag.engine.ts';
import type { Embedder } from '../embedder.ts';
import type { DocumentStore, ChunkResult } from '../retriever.ts';
import type { AiGateway } from 'ai-core';

describe('chunkText', () => {
  it('splits text into overlapping chunks', () => {
    const text = 'a'.repeat(1000);
    const chunks = chunkText(text, 512, 128);
    assert.ok(chunks.length > 1);
    assert.equal(chunks[0].index, 0);
    assert.equal(chunks[0].content.length, 512);
    const start = 1 * (512 - 128);
    assert.equal(chunks[1].content, text.slice(start, start + 512));
  });

  it('handles short text', () => {
    const chunks = chunkText('hello world', 512, 128);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].content, 'hello world');
  });
});

describe('RagEngine', () => {
  const mockEmbedder: Embedder = {
    embed: mock.fn(async () => [0.1, 0.2, 0.3]),
    embedBatch: mock.fn(async () => [[0.1, 0.2, 0.3]]),
  };

  const mockComplete = mock.fn(async () => 'Test answer');
  const mockGateway = { complete: mockComplete } as unknown as AiGateway;

  const mockStore: DocumentStore = {
    searchEmbedding: mock.fn(async (_embedding: number[], _limit: number, _tenantKey: string) => [
      { documentId: 'doc1', chunkIndex: 0, content: 'RAG content chunk', score: 0.95 },
    ]),
  };

  it('queries and returns context', async () => {
    const engine = new RagEngine(mockGateway, mockStore, mockEmbedder);
    const result = await engine.query('test question', 'tenant-1');
    assert.ok(result.context.includes('RAG content chunk'));
    assert.equal(result.results.length, 1);
  });

  it('answers via gateway', async () => {
    const engine = new RagEngine(mockGateway, mockStore, mockEmbedder);
    const answer = await engine.answer('test question', 'tenant-1');
    assert.equal(answer, 'Test answer');
    assert.equal(mockComplete.mock.callCount(), 1);
  });
});
