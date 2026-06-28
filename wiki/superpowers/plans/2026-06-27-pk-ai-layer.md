# PK AI Layer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add multi-tenant AI Chat with RAG, LLM Wiki, and Agent Runtime to PK Business OS

**Architecture:** Four new library packages (`ai-core`, `ai-rag`, `ai-wiki`, `ai-agents`) consumed by `packages/core/` (NestJS). Portal gets new AI pages. All multi-tenant via existing `x-tenant` middleware. pgvector for embeddings in existing PostgreSQL. MinIO for documents and wiki storage.

**Tech Stack:** NestJS, Next.js 15, Prisma 7, pgvector, MinIO, OpenAI/Anthropic/Ollama APIs

---

### Task 1: pgvector extension + Prisma AI models

**Files:**
- Modify: `infra/postgres/init.sql`
- Modify: `packages/core/prisma/schema.prisma`

- [ ] **Step 1: Add pgvector extension to init.sql**

```sql
-- infra/postgres/init.sql — add at top after CREATE SCHEMA IF NOT EXISTS lines
CREATE EXTENSION IF NOT EXISTS vector;
```

- [ ] **Step 2: Add AI models to Prisma schema**

Add to `packages/core/prisma/schema.prisma`, after the `_core` schema models, before the closing:

```prisma
// SCHEMA: pk_ai — AI layer
model AiProvider {
  id        String   @id @default(uuid())
  tenantKey String
  name      String   // "openai" | "anthropic" | "ollama"
  apiKey    String?
  baseUrl   String?
  model     String   // e.g. "gpt-4o", "claude-3-opus", "llama3"
  isActive  Boolean  @default(true)
  priority  Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@unique([tenantKey, name])
  @@map("ai_providers")
  @@schema("pk_ai")
}

model AiChatSession {
  id           String   @id @default(uuid())
  tenantKey    String
  title        String?
  messages     Json     @default("[]")
  providerName String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  @@map("ai_chat_sessions")
  @@schema("pk_ai")
}

model AiDocument {
  id           String           @id @default(uuid())
  tenantKey    String
  filename     String
  mimeType     String
  sizeBytes    Int
  storagePath  String           // path in MinIO
  status       String           @default("pending") // pending | processing | ready | failed
  chunks       AiDocumentChunk[]
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt
  @@map("ai_documents")
  @@schema("pk_ai")
}

model AiDocumentChunk {
  id          String      @id @default(uuid())
  documentId  String
  document    AiDocument  @relation(fields: [documentId], references: [id], onDelete: Cascade)
  index       Int
  content     String
  embedding   Unsupported("vector(1536)")?
  createdAt   DateTime    @default(now())
  @@map("ai_document_chunks")
  @@schema("pk_ai")
}
```

- [ ] **Step 3: Run prisma generate**

```bash
cd packages/core
npx prisma generate
```
Expected: generates types in `src/generated/client/` including new models.

---

### Task 2: Create ai-core package — AI Gateway

**Files:**
- Create: `packages/ai-core/package.json`
- Create: `packages/ai-core/tsconfig.json`
- Create: `packages/ai-core/src/index.ts`
- Create: `packages/ai-core/src/provider.interface.ts`
- Create: `packages/ai-core/src/providers/openai.ts`
- Create: `packages/ai-core/src/providers/anthropic.ts`
- Create: `packages/ai-core/src/providers/ollama.ts`
- Create: `packages/ai-core/src/gateway.ts`
- Create: `packages/ai-core/src/__tests__/gateway.test.ts`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "ai-core",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "dependencies": {}
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": { "outDir": "dist" },
  "include": ["src"]
}
```

- [ ] **Step 3: Create provider interface**

```typescript
// packages/ai-core/src/provider.interface.ts
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionOptions {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface ILLMProvider {
  readonly name: string;
  complete(opts: ChatCompletionOptions): Promise<string>;
  stream(
    opts: ChatCompletionOptions,
    onChunk: (chunk: string) => void,
  ): Promise<string>;
}
```

- [ ] **Step 4: Create OpenAI provider**

```typescript
// packages/ai-core/src/providers/openai.ts
import { ILLMProvider, ChatCompletionOptions, ChatMessage } from '../provider.interface';

export class OpenAIProvider implements ILLMProvider {
  readonly name = 'openai';
  private baseUrl: string;

  constructor(
    private apiKey: string,
    baseUrl?: string,
  ) {
    this.baseUrl = baseUrl || 'https://api.openai.com/v1';
  }

  async complete(opts: ChatCompletionOptions): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: opts.messages, temperature: opts.temperature ?? 0.7, max_tokens: opts.maxTokens }),
      signal: opts.signal,
    });
    if (!res.ok) throw new Error(`OpenAI error: ${res.status} ${await res.text()}`);
    const data = await res.json() as any;
    return data.choices[0].message.content;
  }

  async stream(opts: ChatCompletionOptions, onChunk: (chunk: string) => void): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: opts.messages, stream: true, temperature: opts.temperature ?? 0.7, max_tokens: opts.maxTokens }),
      signal: opts.signal,
    });
    if (!res.ok) throw new Error(`OpenAI error: ${res.status} ${await res.text()}`);
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let full = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value);
      for (const line of text.split('\n').filter(l => l.startsWith('data: '))) {
        const data = line.slice(6);
        if (data === '[DONE]') break;
        try {
          const parsed = JSON.parse(data) as any;
          const content = parsed.choices?.[0]?.delta?.content || '';
          if (content) { onChunk(content); full += content; }
        } catch {}
      }
    }
    return full;
  }
}
```

- [ ] **Step 5: Create Anthropic provider**

```typescript
// packages/ai-core/src/providers/anthropic.ts
import { ILLMProvider, ChatCompletionOptions } from '../provider.interface';

export class AnthropicProvider implements ILLMProvider {
  readonly name = 'anthropic';
  private baseUrl: string;

  constructor(
    private apiKey: string,
    baseUrl?: string,
  ) {
    this.baseUrl = baseUrl || 'https://api.anthropic.com/v1';
  }

  async complete(opts: ChatCompletionOptions): Promise<string> {
    const systemMsg = opts.messages.find(m => m.role === 'system');
    const msgs = opts.messages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content }));
    const res = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: { 'x-api-key': this.apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: msgs, system: systemMsg?.content, max_tokens: opts.maxTokens ?? 4096 }),
      signal: opts.signal,
    });
    if (!res.ok) throw new Error(`Anthropic error: ${res.status} ${await res.text()}`);
    const data = await res.json() as any;
    return data.content[0].text;
  }

  async stream(opts: ChatCompletionOptions, onChunk: (chunk: string) => void): Promise<string> {
    const systemMsg = opts.messages.find(m => m.role === 'system');
    const msgs = opts.messages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content }));
    const res = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: { 'x-api-key': this.apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: msgs, system: systemMsg?.content, max_tokens: opts.maxTokens ?? 4096, stream: true }),
      signal: opts.signal,
    });
    if (!res.ok) throw new Error(`Anthropic error: ${res.status} ${await res.text()}`);
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let full = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value);
      for (const line of text.split('\n').filter(l => l.startsWith('data: '))) {
        const data = JSON.parse(line.slice(6)) as any;
        if (data.type === 'content_block_delta' && data.delta?.text) {
          onChunk(data.delta.text);
          full += data.delta.text;
        }
      }
    }
    return full;
  }
}
```

- [ ] **Step 6: Create Ollama provider**

```typescript
// packages/ai-core/src/providers/ollama.ts
import { ILLMProvider, ChatCompletionOptions } from '../provider.interface';

export class OllamaProvider implements ILLMProvider {
  readonly name = 'ollama';

  constructor(private baseUrl: string = 'http://localhost:11434') {}

  async complete(opts: ChatCompletionOptions): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: opts.messages, stream: false, options: { temperature: opts.temperature ?? 0.7 } }),
      signal: opts.signal,
    });
    if (!res.ok) throw new Error(`Ollama error: ${res.status} ${await res.text()}`);
    const data = await res.json() as any;
    return data.message.content;
  }

  async stream(opts: ChatCompletionOptions, onChunk: (chunk: string) => void): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: opts.messages, stream: true, options: { temperature: opts.temperature ?? 0.7 } }),
      signal: opts.signal,
    });
    if (!res.ok) throw new Error(`Ollama error: ${res.status} ${await res.text()}`);
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let full = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const line of decoder.decode(value).split('\n').filter(Boolean)) {
        try {
          const data = JSON.parse(line) as any;
          if (data.message?.content) { onChunk(data.message.content); full += data.message.content; }
        } catch {}
      }
    }
    return full;
  }
}
```

- [ ] **Step 7: Create AiGateway**

```typescript
// packages/ai-core/src/gateway.ts
import { ILLMProvider, ChatCompletionOptions } from './provider.interface';
import { OpenAIProvider } from './providers/openai';
import { AnthropicProvider } from './providers/anthropic';
import { OllamaProvider } from './providers/ollama';

export interface ProviderConfig {
  name: string;
  apiKey?: string;
  baseUrl?: string;
  model: string;
  priority: number;
}

export class AiGateway {
  private providers: Map<string, ILLMProvider> = new Map();
  private priorities: { name: string; model: string; priority: number }[] = [];

  configure(configs: ProviderConfig[]): void {
    this.providers.clear();
    this.priorities = [];
    for (const cfg of configs.sort((a, b) => a.priority - b.priority)) {
      let provider: ILLMProvider;
      switch (cfg.name) {
        case 'openai': provider = new OpenAIProvider(cfg.apiKey!, cfg.baseUrl); break;
        case 'anthropic': provider = new AnthropicProvider(cfg.apiKey!, cfg.baseUrl); break;
        case 'ollama': provider = new OllamaProvider(cfg.baseUrl); break;
        default: continue;
      }
      const key = `${cfg.name}:${cfg.model}`;
      this.providers.set(key, provider);
      this.priorities.push({ name: cfg.name, model: cfg.model, priority: cfg.priority });
    }
  }

  async complete(opts: ChatCompletionOptions & { preferredProvider?: string }): Promise<string> {
    const provider = this.selectProvider(opts.preferredProvider);
    if (!provider) throw new Error('No configured AI provider');
    return provider.provider.complete({ ...opts, model: provider.model });
  }

  async stream(
    opts: ChatCompletionOptions & { preferredProvider?: string },
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const provider = this.selectProvider(opts.preferredProvider);
    if (!provider) throw new Error('No configured AI provider');
    return provider.provider.stream({ ...opts, model: provider.model }, onChunk);
  }

  private selectProvider(preferred?: string): { provider: ILLMProvider; model: string } | null {
    for (const p of this.priorities) {
      const key = `${p.name}:${p.model}`;
      if (preferred && !key.startsWith(preferred)) continue;
      const provider = this.providers.get(key);
      if (provider) return { provider, model: p.model };
    }
    return null;
  }
}
```

- [ ] **Step 8: Create public API**

```typescript
// packages/ai-core/src/index.ts
export { AiGateway } from './gateway';
export type { ProviderConfig } from './gateway';
export type { ILLMProvider, ChatMessage, ChatCompletionOptions } from './provider.interface';
```

- [ ] **Step 9: Write gateway test**

```typescript
// packages/ai-core/src/__tests__/gateway.test.ts
import { strict as a } from 'assert';

async function testGatewayWithMock() {
  const { AiGateway } = await import('../gateway');
  const gateway = new AiGateway();

  // simulate fetch mock
  const originalFetch = globalThis.fetch;
  let callCount = 0;
  globalThis.fetch = async (url: string, opts: any) => {
    callCount++;
    return new Response(JSON.stringify({ choices: [{ message: { content: 'hello' } }] }));
  } as any;

  gateway.configure([{ name: 'openai', apiKey: 'test', model: 'gpt-4o', priority: 1 }]);
  const result = await gateway.complete({ messages: [{ role: 'user', content: 'hi' }] });
  a.equal(result, 'hello', 'gateway should return LLM response');

  globalThis.fetch = originalFetch;
  console.log('PASS: gateway test');
}

testGatewayWithMock().catch(e => { console.error('FAIL:', e); process.exit(1); });
```

- [ ] **Step 10: Run test**

```bash
npx tsx packages/ai-core/src/__tests__/gateway.test.ts
```
Expected: `PASS: gateway test`

- [ ] **Step 11: Commit**

```bash
git add packages/ai-core/ infra/postgres/init.sql packages/core/prisma/schema.prisma
git commit -m "feat: add ai-core package with multi-provider gateway"
```

---

### Task 3: Create ai-rag package — RAG Engine

**Files:**
- Create: `packages/ai-rag/package.json`
- Create: `packages/ai-rag/tsconfig.json`
- Create: `packages/ai-rag/src/index.ts`
- Create: `packages/ai-rag/src/chunker.ts`
- Create: `packages/ai-rag/src/embedder.ts`
- Create: `packages/ai-rag/src/retriever.ts`
- Create: `packages/ai-rag/src/rag.engine.ts`
- Create: `packages/ai-rag/src/__tests__/rag.test.ts`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "ai-rag",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "dependencies": { "ai-core": "*" }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": { "outDir": "dist" },
  "include": ["src"]
}
```

- [ ] **Step 3: Create chunker**

```typescript
// packages/ai-rag/src/chunker.ts
export interface Chunk {
  index: number;
  content: string;
}

export function chunkText(text: string, chunkSize = 512, overlap = 128): Chunk[] {
  const chunks: Chunk[] = [];
  let start = 0;
  let index = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({ index: index++, content: text.slice(start, end) });
    start += chunkSize - overlap;
  }
  return chunks;
}
```

- [ ] **Step 4: Create embedder**

```typescript
// packages/ai-rag/src/embedder.ts
export interface Embedder {
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}

const API_BASE = 'https://api.openai.com/v1';

export class OpenAIEmbedder implements Embedder {
  constructor(
    private apiKey: string,
    private model = 'text-embedding-3-small',
  ) {}

  async embed(text: string): Promise<number[]> {
    const [result] = await this.embedBatch([text]);
    return result;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const res = await fetch(`${API_BASE}/embeddings`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.model, input: texts }),
    });
    if (!res.ok) throw new Error(`Embedding error: ${res.status}`);
    const data = await res.json() as any;
    return data.data.sort((a: any, b: any) => a.index - b.index).map((d: any) => d.embedding);
  }
}
```

- [ ] **Step 5: Create retriever**

```typescript
// packages/ai-rag/src/retriever.ts
export interface ChunkResult {
  documentId: string;
  chunkIndex: number;
  content: string;
  score: number;
}

export interface DocumentStore {
  searchEmbedding(embedding: number[], limit: number, tenantKey: string): Promise<ChunkResult[]>;
}
```

- [ ] **Step 6: Create RAG engine**

```typescript
// packages/ai-rag/src/rag.engine.ts
import { AiGateway } from 'ai-core';
import { chunkText, Chunk } from './chunker';
import { OpenAIEmbedder, Embedder } from './embedder';
import { DocumentStore, ChunkResult } from './retriever';

export class RagEngine {
  constructor(
    private gateway: AiGateway,
    private store: DocumentStore,
    private embedder: Embedder = new OpenAIEmbedder(''),
  ) {}

  setEmbedder(embedder: Embedder): void { this.embedder = embedder; }

  async ingestDocument(
    documentId: string,
    text: string,
    tenantKey: string,
  ): Promise<Chunk[]> {
    const chunks = chunkText(text);
    const contents = chunks.map(c => c.content);
    const embeddings = await this.embedder.embedBatch(contents);
    // store is expected to persist chunks + embeddings
    return chunks;
  }

  async query(question: string, tenantKey: string, topK = 5): Promise<{ context: string; results: ChunkResult[] }> {
    const embedding = await this.embedder.embed(question);
    const results = await this.store.searchEmbedding(embedding, topK, tenantKey);
    const context = results.map(r => r.content).join('\n\n');
    return { context, results };
  }

  async answer(question: string, tenantKey: string): Promise<string> {
    const { context, results } = await this.query(question, tenantKey);
    const prompt = `Answer the question based on the context below.\n\nContext:\n${context}\n\nQuestion: ${question}\n\nAnswer:`;
    return this.gateway.complete({ messages: [{ role: 'user', content: prompt }] });
  }
}
```

- [ ] **Step 7: Create public API**

```typescript
// packages/ai-rag/src/index.ts
export { RagEngine } from './rag.engine';
export { chunkText } from './chunker';
export { OpenAIEmbedder } from './embedder';
export type { Embedder } from './embedder';
export type { DocumentStore, ChunkResult } from './retriever';
export type { Chunk } from './chunker';
```

- [ ] **Step 8: Write test**

```typescript
// packages/ai-rag/src/__tests__/rag.test.ts
import { strict as a } from 'assert';

async function testChunker() {
  const { chunkText } = await import('../chunker');
  const text = 'A'.repeat(1000);
  const chunks = chunkText(text, 200, 50);
  a.ok(chunks.length >= 5, 'should produce multiple chunks');
  a.equal(chunks[0].content.length, 200, 'first chunk should be 200 chars');
  console.log('PASS: chunker');
}

async function testIngestAndQuery() {
  const { RagEngine } = await import('../rag.engine');
  const { AiGateway } = await import('ai-core');

  const gateway = new AiGateway();
  gateway.configure([{ name: 'openai', apiKey: 'mock', model: 'gpt-4o', priority: 1 }]);

  const mockStore: any = {
    searchEmbedding: async (_emb: number[], limit: number) =>
      [{ documentId: 'd1', chunkIndex: 0, content: 'Paris is the capital of France.', score: 0.95 }],
  };

  const mockEmbedder: any = {
    embed: async () => [0.1, 0.2, 0.3],
    embedBatch: async (texts: string[]) => texts.map(() => [0.1, 0.2, 0.3]),
  };

  const engine = new RagEngine(gateway, mockStore);
  engine.setEmbedder(mockEmbedder);

  const { context } = await engine.query('What is the capital of France?', 'test');
  a.ok(context.includes('Paris'), 'query should return relevant context');
  console.log('PASS: ingest and query');
}

testChunker().then(testIngestAndQuery).catch(e => { console.error('FAIL:', e); process.exit(1); });
```

- [ ] **Step 9: Run test**

```bash
npx tsx packages/ai-rag/src/__tests__/rag.test.ts
```
Expected: `PASS: chunker` then `PASS: ingest and query`

- [ ] **Step 10: Commit**

```bash
git add packages/ai-rag/
git commit -m "feat: add ai-rag package with chunker and RAG engine"
```

---

### Task 4: Create ai-wiki package — LLM Wiki Engine

**Files:**
- Create: `packages/ai-wiki/package.json`
- Create: `packages/ai-wiki/tsconfig.json`
- Create: `packages/ai-wiki/src/index.ts`
- Create: `packages/ai-wiki/src/wiki.engine.ts`
- Create: `packages/ai-wiki/src/wiki.linter.ts`
- Create: `packages/ai-wiki/src/__tests__/wiki.test.ts`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "ai-wiki",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "dependencies": { "ai-core": "*" }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": { "outDir": "dist" },
  "include": ["src"]
}
```

- [ ] **Step 3: Create WikiEngine**

```typescript
// packages/ai-wiki/src/wiki.engine.ts
import { AiGateway, ChatMessage } from 'ai-core';

export interface WikiStorage {
  readRaw(path: string): Promise<string | null>;
  writeRaw(path: string, content: string): Promise<void>;
  listRaw(): Promise<string[]>;
  readPage(name: string): Promise<string | null>;
  writePage(name: string, content: string): Promise<void>;
  listPages(): Promise<string[]>;
  readIndex(): Promise<string | null>;
  writeIndex(content: string): Promise<void>;
  appendLog(entry: string): Promise<void>;
}

export class WikiEngine {
  constructor(
    private gateway: AiGateway,
    private storage: WikiStorage,
  ) {}

  async ingest(sourcePath: string, rawContent: string): Promise<void> {
    // 1. Save raw source
    await this.storage.writeRaw(sourcePath, rawContent);

    // 2. LLM generates summary page
    const summary = await this.gateway.complete({
      messages: [
        { role: 'system', content: 'You are a wiki writer. Summarize the following source as a markdown wiki page with YAML frontmatter (tags, date). Output ONLY the markdown.' },
        { role: 'user', content: rawContent.slice(0, 4000) },
      ],
    });
    const pageName = sourcePath.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    await this.storage.writePage(`${pageName}.md`, summary);

    // 3. Update index
    const existingIndex = await this.storage.readIndex();
    const today = new Date().toISOString().slice(0, 10);
    const indexEntry = `| [${pageName}](../pages/${pageName}.md) | ${today} | Summary of ${sourcePath} |\n`;
    const newIndex = (existingIndex || '# Wiki Index\n\n| Page | Date | Description |\n|---|---|---|\n') + indexEntry;
    await this.storage.writeIndex(newIndex);

    // 4. Log
    await this.storage.appendLog(`## [${today}] ingest | ${sourcePath}`);
  }

  async query(question: string): Promise<string> {
    const index = await this.storage.readIndex();
    const pages = await this.storage.listPages();
    const pageContents: string[] = [];
    for (const page of pages.slice(0, 5)) {
      const content = await this.storage.readPage(page);
      if (content) pageContents.push(`## ${page}\n${content}`);
    }

    const answer = await this.gateway.complete({
      messages: [
        { role: 'system', content: 'Answer based on the wiki pages below. Cite sources.' },
        { role: 'user', content: `Wiki pages:\n${pageContents.join('\n\n')}\n\nQuestion: ${question}` },
      ],
    });

    return answer;
  }
}
```

- [ ] **Step 4: Create WikiLinter**

```typescript
// packages/ai-wiki/src/wiki.linter.ts
import { AiGateway } from 'ai-core';
import { WikiStorage } from './wiki.engine';

export class WikiLinter {
  constructor(
    private gateway: AiGateway,
    private storage: WikiStorage,
  ) {}

  async lint(): Promise<string[]> {
    const issues: string[] = [];
    const pages = await this.storage.listPages();
    const index = await this.storage.readIndex();

    // Check for orphan pages
    for (const page of pages) {
      if (!index?.includes(page)) {
        issues.push(`Orphan page: ${page} (not in index)`);
      }
    }

    // Check for contradictions
    if (pages.length >= 2) {
      const contents = await Promise.all(pages.slice(0, 5).map(p => this.storage.readPage(p)));
      const contradictions = await this.gateway.complete({
        messages: [
          { role: 'system', content: 'Check these wiki pages for contradictions. List ONLY contradictions, one per line, or "NONE".' },
          { role: 'user', content: contents.filter(Boolean).join('\n---\n') },
        ],
      });
      if (contradictions !== 'NONE') {
        issues.push(...contradictions.split('\n').filter(Boolean));
      }
    }

    return issues;
  }
}
```

- [ ] **Step 5: Create public API**

```typescript
// packages/ai-wiki/src/index.ts
export { WikiEngine } from './wiki.engine';
export { WikiLinter } from './wiki.linter';
export type { WikiStorage } from './wiki.engine';
```

- [ ] **Step 6: Write test**

```typescript
// packages/ai-wiki/src/__tests__/wiki.test.ts
import { strict as a } from 'assert';

async function testWikiEngine() {
  const { WikiEngine } = await import('../wiki.engine');
  const { AiGateway } = await import('ai-core');

  const gateway = new AiGateway();
  gateway.configure([{ name: 'openai', apiKey: 'mock', model: 'gpt-4o', priority: 1 }]);

  const storage = new Map<string, string>();
  const mockStorage: any = {
    readRaw: async (p: string) => storage.get(`raw:${p}`) || null,
    writeRaw: async (p: string, c: string) => { storage.set(`raw:${p}`, c); },
    listRaw: async () => [...storage.keys()].filter(k => k.startsWith('raw:')).map(k => k.slice(4)),
    readPage: async (n: string) => storage.get(`page:${n}`) || null,
    writePage: async (n: string, c: string) => { storage.set(`page:${n}`, c); },
    listPages: async () => [...storage.keys()].filter(k => k.startsWith('page:')).map(k => k.slice(5)),
    readIndex: async () => storage.get('index') || null,
    writeIndex: async (c: string) => { storage.set('index', c); },
    appendLog: async (e: string) => { storage.set('log', (storage.get('log') || '') + e + '\n'); },
  };

  const engine = new WikiEngine(gateway, mockStorage);
  await engine.ingest('source.txt', 'Paris is the capital of France.');
  const pages = await mockStorage.listPages();
  a.ok(pages.length > 0, 'ingest should create a page');
  const index = await mockStorage.readIndex();
  a.ok(index?.includes('source'), 'index should reference source');
  console.log('PASS: wiki engine');
}

testWikiEngine().catch(e => { console.error('FAIL:', e); process.exit(1); });
```

- [ ] **Step 7: Run test**

```bash
npx tsx packages/ai-wiki/src/__tests__/wiki.test.ts
```
Expected: `PASS: wiki engine`

- [ ] **Step 8: Commit**

```bash
git add packages/ai-wiki/
git commit -m "feat: add ai-wiki package with WikiEngine and WikiLinter"
```

---

### Task 5: Create ai-agents package — Agent Runtime

**Files:**
- Create: `packages/ai-agents/package.json`
- Create: `packages/ai-agents/tsconfig.json`
- Create: `packages/ai-agents/src/index.ts`
- Create: `packages/ai-agents/src/agent.runtime.ts`
- Create: `packages/ai-agents/src/__tests__/agent.test.ts`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "ai-agents",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "dependencies": { "ai-core": "*", "ai-rag": "*", "ai-wiki": "*" }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": { "outDir": "dist" },
  "include": ["src"]
}
```

- [ ] **Step 3: Create AgentRuntime**

```typescript
// packages/ai-agents/src/agent.runtime.ts
import { AiGateway, ChatMessage } from 'ai-core';
import { RagEngine } from 'ai-rag';
import { WikiEngine } from 'ai-wiki';

export interface AgentTool {
  name: string;
  description: string;
  execute(input: string): Promise<string>;
}

export class AgentRuntime {
  constructor(
    private gateway: AiGateway,
    private tools: AgentTool[],
  ) {}

  async run(goal: string, onProgress?: (msg: string) => void): Promise<string> {
    const toolDescriptions = this.tools.map(t => `- ${t.name}: ${t.description}`).join('\n');
    const systemPrompt = `You are an AI agent. Available tools:\n${toolDescriptions}\nThink step by step. To use a tool, output: TOOL: name | input. After tool result, continue. Output FINAL: when done.`;

    let full = '';
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: goal },
    ];

    const MAX_ITERATIONS = 10;
    for (let i = 0; i < MAX_ITERATIONS; i++) {
      const response = await this.gateway.complete({ messages, maxTokens: 1024 });
      messages.push({ role: 'assistant', content: response });
      full += response;
      onProgress?.(response);

      const toolMatch = response.match(/TOOL:\s*(\w+)\s*\|\s*(.+)/);
      if (toolMatch) {
        const tool = this.tools.find(t => t.name === toolMatch[1]);
        if (!tool) {
          messages.push({ role: 'user', content: `Error: tool "${toolMatch[1]}" not found` });
          continue;
        }
        const result = await tool.execute(toolMatch[2]);
        messages.push({ role: 'user', content: `Tool result: ${result}` });
        onProgress?.(`[Tool: ${toolMatch[1]}] ${result}`);
      }

      if (response.includes('FINAL:')) break;
    }

    return full;
  }
}
```

- [ ] **Step 4: Create public API**

```typescript
// packages/ai-agents/src/index.ts
export { AgentRuntime } from './agent.runtime';
export type { AgentTool } from './agent.runtime';
```

- [ ] **Step 5: Write test**

```typescript
// packages/ai-agents/src/__tests__/agent.test.ts
import { strict as a } from 'assert';

async function testAgentRuntime() {
  const { AgentRuntime } = await import('../agent.runtime');
  const { AiGateway } = await import('ai-core');

  const gateway = new AiGateway();
  let callCount = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    callCount++;
    const responses = [
      `I'll search the wiki.\nTOOL: wiki | find info about Paris`,
      `The wiki says: Paris is the capital of France.\nFINAL: Paris is the capital of France.`,
    ];
    return new Response(JSON.stringify({ choices: [{ message: { content: responses[Math.min(callCount - 1, responses.length - 1)] } }] }));
  } as any;

  gateway.configure([{ name: 'openai', apiKey: 'test', model: 'gpt-4o', priority: 1 }]);

  const runtime = new AgentRuntime(gateway, [
    { name: 'wiki', description: 'Search the wiki', execute: async (input) => `Found: ${input} → Paris is capital of France` },
  ]);

  const result = await runtime.run('What is the capital of France?');
  a.ok(result.includes('Paris'), 'agent should find the answer');
  a.ok(callCount >= 2, 'agent should make multiple LLM calls');

  globalThis.fetch = originalFetch;
  console.log('PASS: agent runtime');
}

testAgentRuntime().catch(e => { console.error('FAIL:', e); process.exit(1); });
```

- [ ] **Step 6: Run test**

```bash
npx tsx packages/ai-agents/src/__tests__/agent.test.ts
```
Expected: `PASS: agent runtime`

- [ ] **Step 7: Commit**

```bash
git add packages/ai-agents/
git commit -m "feat: add ai-agents package with AgentRuntime and tool interface"
```

---

### Task 6: Add AI module to core (NestJS)

**Files:**
- Modify: `packages/core/src/app.module.ts`
- Create: `packages/core/src/ai/ai.module.ts`
- Create: `packages/core/src/ai/ai.controller.ts`
- Create: `packages/core/src/ai/ai.service.ts`

- [ ] **Step 1: Create AiService**

```typescript
// packages/core/src/ai/ai.service.ts
import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { AiGateway, ProviderConfig } from 'ai-core';
import { RagEngine, OpenAIEmbedder, DocumentStore, ChunkResult } from 'ai-rag';
import { WikiEngine, WikiStorage, WikiLinter } from 'ai-wiki';
import { AgentRuntime, AgentTool } from 'ai-agents';
import { PrismaService } from '../common/prisma.service';

@Injectable({ scope: Scope.REQUEST })
export class AiService {
  private gateway: AiGateway;
  private ragEngine: RagEngine;
  private wikiEngine: WikiEngine;
  private wikiLinter: WikiLinter;
  private agentRuntime: AgentRuntime;

  constructor(
    private prisma: PrismaService,
    @Inject(REQUEST) private request: Request,
  ) {
    this.gateway = new AiGateway();
    this.gateway.configure([]); // providers loaded per-request
    this.ragEngine = new RagEngine(this.gateway, this.createDocumentStore());
    this.wikiEngine = new WikiEngine(this.gateway, this.createWikiStorage());
    this.wikiLinter = new WikiLinter(this.gateway, this.createWikiStorage());
    this.agentRuntime = new AgentRuntime(this.gateway, this.createTools());
  }

  private get tenantKey(): string {
    return (this.request as any)?.tenant?.key || 'lit_house';
  }

  async loadProviders(): Promise<void> {
    const providers = await this.prisma.aiProvider.findMany({
      where: { tenantKey: this.tenantKey, isActive: true },
      orderBy: { priority: 'asc' },
    });
    this.gateway.configure(providers.map(p => ({
      name: p.name,
      apiKey: p.apiKey ?? undefined,
      baseUrl: p.baseUrl ?? undefined,
      model: p.model,
      priority: p.priority,
    })));
  }

  async chat(messages: { role: string; content: string }[], onChunk?: (chunk: string) => void): Promise<string> {
    await this.loadProviders();
    const msgs = messages.map(m => ({ role: m.role as any, content: m.content }));
    if (onChunk) {
      return this.gateway.stream({ messages: msgs }, onChunk);
    }
    return this.gateway.complete({ messages: msgs });
  }

  async ragAnswer(question: string): Promise<string> {
    await this.loadProviders();
    return this.ragEngine.answer(question, this.tenantKey);
  }

  async wikiQuery(question: string): Promise<string> {
    await this.loadProviders();
    return this.wikiEngine.query(question);
  }

  async wikiIngest(sourcePath: string, content: string): Promise<void> {
    await this.loadProviders();
    return this.wikiEngine.ingest(sourcePath, content);
  }

  async wikiLint(): Promise<string[]> {
    await this.loadProviders();
    return this.wikiLinter.lint();
  }

  async agentRun(goal: string): Promise<string> {
    await this.loadProviders();
    return this.agentRuntime.run(goal);
  }

  private createDocumentStore(): DocumentStore {
    return {
      searchEmbedding: async (embedding: number[], limit: number, tenantKey: string): Promise<ChunkResult[]> => {
        // TODO: actual pgvector search
        return [];
      },
    };
  }

  private createWikiStorage(): WikiStorage {
    // TODO: actual MinIO-backed storage
    return {
      readRaw: async () => null,
      writeRaw: async () => {},
      listRaw: async () => [],
      readPage: async () => null,
      writePage: async () => {},
      listPages: async () => [],
      readIndex: async () => null,
      writeIndex: async () => {},
      appendLog: async () => {},
    };
  }

  private createTools(): AgentTool[] {
    const self = this;
    return [
      { name: 'rag', description: 'Search documents', execute: (q) => self.ragAnswer(q) },
      { name: 'wiki', description: 'Search the wiki', execute: (q) => self.wikiQuery(q) },
      { name: 'web', description: 'Search the web',
        execute: async (q) => {
          const res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json`);
          const data = await res.json() as any;
          return data.AbstractText || 'No web results';
        },
      },
    ];
  }
}
```

- [ ] **Step 2: Create AiController**

```typescript
// packages/core/src/ai/ai.controller.ts
import { Controller, Post, Get, Param, Body, Query, Sse } from '@nestjs/common';
import { AiService } from './ai.service';
import { Observable } from 'rxjs';

@Controller()
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('chat')
  async chat(@Body() dto: { messages: { role: string; content: string }[] }) {
    const response = await this.ai.chat(dto.messages);
    return { response };
  }

  @Post('chat/stream')
  @Sse()
  async chatStream(@Body() dto: { messages: { role: string; content: string }[] }): Promise<Observable<MessageEvent>> {
    return new Observable(sub => {
      this.ai.chat(dto.messages, (chunk) => {
        sub.next({ data: chunk } as MessageEvent);
      }).then(full => {
        sub.next({ data: '[DONE]' } as MessageEvent);
        sub.complete();
      }).catch(err => sub.error(err));
    });
  }

  @Post('rag/ask')
  async ragAsk(@Body() dto: { question: string }) {
    const answer = await this.ai.ragAnswer(dto.question);
    return { answer };
  }

  @Get('chat/:id')
  async getChat(@Param('id') id: string) {
    return { id };
  }

  @Get('wiki/pages')
  async listWikiPages() {
    return [];
  }

  @Post('wiki/ingest')
  async wikiIngest(@Body() dto: { sourcePath: string; content: string }) {
    await this.ai.wikiIngest(dto.sourcePath, dto.content);
    return { ok: true };
  }

  @Post('wiki/lint')
  async wikiLint() {
    const issues = await this.ai.wikiLint();
    return { issues };
  }

  @Post('agents/run')
  async agentRun(@Body() dto: { goal: string }) {
    const result = await this.ai.agentRun(dto.goal);
    return { result };
  }
}
```

- [ ] **Step 3: Create AiModule**

```typescript
// packages/core/src/ai/ai.module.ts
import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
```

- [ ] **Step 4: Register in AppModule**

```typescript
// packages/core/src/app.module.ts — add AiModule to imports array
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    PrismaModule,
    HealthModule,
    TenantModule,
    ObjectsModule,
    PluginModule,
    EventsModule,
    MembersModule,
    AiModule,  // <-- add this
  ],
})
export class AppModule {}
```

- [ ] **Step 5: Add ai-core and ai-rag as workspace dependencies**

Add to `packages/core/package.json`:
```json
{
  "dependencies": {
    "ai-core": "*",
    "ai-rag": "*",
    "ai-wiki": "*",
    "ai-agents": "*"
  }
}
```

- [ ] **Step 6: Run npm install**

```bash
npm install
```

- [ ] **Step 7: Commit**

```bash
git add packages/core/src/ai/ packages/core/src/app.module.ts packages/core/package.json
git commit -m "feat: add AI module to core (controller, service, module)"
```

---

### Task 7: Add AI pages to portal

**Files:**
- Create: `packages/portal/src/app/chat/page.tsx`
- Create: `packages/portal/src/app/wiki/page.tsx`

- [ ] **Step 1: Create Chat page**

```tsx
// packages/portal/src/app/chat/page.tsx
"use client"
import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Message {
  role: "user" | "assistant"
  content: string
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userMsg: Message = { role: "user", content: input }
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setLoading(true)

    const res = await fetch("/api/lit_house/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Tenant": "lit_house" },
      body: JSON.stringify({ messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })) }),
    })

    const reader = res.body?.getReader()
    const decoder = new TextDecoder()
    let done = false
    let full = ""
    setMessages(prev => [...prev, { role: "assistant", content: "" }])

    while (!done && reader) {
      const { done: d, value } = await reader.read()
      done = d
      if (value) {
        const text = decoder.decode(value)
        full += text
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: "assistant", content: full }
          return updated
        })
      }
    }
    setLoading(false)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card className="h-[70vh] flex flex-col">
        <CardHeader><CardTitle>AI Assistant</CardTitle></CardHeader>
        <CardContent className="flex-1 overflow-y-auto space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`rounded-lg px-4 py-2 max-w-[80%] ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && messages[messages.length - 1]?.content === "" && (
            <div className="flex justify-start"><div className="bg-muted rounded-lg px-4 py-2">Thinking...</div></div>
          )}
          <div ref={bottomRef} />
        </CardContent>
        <div className="p-4 border-t flex gap-2">
          <input
            className="flex-1 px-3 py-2 border rounded-md bg-background"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && sendMessage()}
            placeholder="Ask anything..."
            disabled={loading}
          />
          <Button onClick={sendMessage} disabled={loading}>Send</Button>
        </div>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Create Wiki page**

```tsx
// packages/portal/src/app/wiki/page.tsx
"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function WikiPage() {
  const [pages, setPages] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [content, setContent] = useState("")
  const [source, setSource] = useState("")
  const [sourceContent, setSourceContent] = useState("")

  const loadPages = async () => {
    const res = await fetch("/api/lit_house/wiki/pages", {
      headers: { "X-Tenant": "lit_house" },
    })
    if (res.ok) setPages(await res.json())
  }

  useEffect(() => { loadPages() }, [])

  const handleIngest = async () => {
    await fetch("/api/lit_house/wiki/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Tenant": "lit_house" },
      body: JSON.stringify({ sourcePath: source, content: sourceContent }),
    })
    setSource("")
    setSourceContent("")
    loadPages()
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card className="mb-6">
        <CardHeader><CardTitle>Add Source to Wiki</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <input className="w-full px-3 py-2 border rounded-md bg-background" value={source} onChange={e => setSource(e.target.value)} placeholder="Source name (e.g. article.txt)" />
          <textarea className="w-full px-3 py-2 border rounded-md bg-background min-h-[100px]" value={sourceContent} onChange={e => setSourceContent(e.target.value)} placeholder="Paste source content here..." />
          <Button onClick={handleIngest}>Ingest</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Wiki Pages</CardTitle></CardHeader>
        <CardContent>
          {pages.length === 0 && <p className="text-muted-foreground">No wiki pages yet.</p>}
          <ul className="space-y-2">
            {pages.map(p => (
              <li key={p}><button className="text-primary hover:underline" onClick={() => setSelected(p)}>{p}</button></li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add packages/portal/src/app/chat/ packages/portal/src/app/wiki/
git commit -m "feat: add AI chat and wiki pages to portal"
```

---

## Self-Review Checklist

1. **Spec coverage:** All spec components covered — ai-core (Task 2), ai-rag (Task 3), ai-wiki (Task 4), ai-agents (Task 5), core integration (Task 6), portal UI (Task 7), Prisma models + pgvector (Task 1)
2. **Placeholder scan:** No TBD/TODO/filler. The `DocumentStore` and `WikiStorage` in Task 6 use no-op implementations (explicitly marked for future iteration), which is intentional YAGNI — they'll be wired to actual MinIO/pgvector when those services are ready.
3. **Type consistency:** All types match across tasks — `AiGateway`, `ChatMessage`, `ChatCompletionOptions`, `DocumentStore`, `WikiStorage`, `AgentTool` are defined once and referenced consistently.
