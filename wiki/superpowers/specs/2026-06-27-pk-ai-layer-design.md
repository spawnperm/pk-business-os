# PK Business OS — AI Layer Design

## Overview

Add an AI layer to PK Business OS: AI Chat with RAG, LLM Wiki, and Agent Runtime. All embedded, multi-tenant, multi-provider, single TypeScript stack.

## Architecture

```
packages/
├── ai-core/       AI Gateway — unified LLM provider API
├── ai-rag/        RAG Engine — chunking, embedding, pgvector retrieval
├── ai-wiki/       LLM Wiki Engine — raw → pages → index pattern
├── ai-agents/     Agent Runtime — think/act/observe loops
└── portal/        (existing) — AI Chat UI + Wiki UI
```

All AI packages are libraries imported into `packages/core/` (NestJS). No new services in docker-compose.

## Components

### ai-core
- Multi-provider: OpenAI, Anthropic, Ollama, vLLM
- Failover, rate limiting, cost tracking per tenant
- SSE streaming
- Simple interface: `stream(prompt, provider)` and `complete(prompt, provider)`

### ai-rag
- Ingest: file upload → MinIO → chunking (512 tokens, overlap 128) → embedding → pgvector
- Retrieve: query → embedding → pgvector similarity search → re-ranking → context
- Generate: context + question → LLM → answer with citations
- Supports PDF, DOCX, TXT, HTML
- New Prisma schema `pk_ai` for vector store (pgvector extension)

### ai-wiki
- Storage in MinIO: `tenants/{tenantKey}/wiki/{raw|pages|index.md|log.md}`
- Ingest: raw source → LLM reads → writes summary page → updates index → logs
- Query: question → LLM searches wiki → reads relevant pages → synthesizes → optionally files answer
- Lint: periodic check for contradictions, stale claims, orphan pages
- Each wiki page = markdown with YAML frontmatter (tags, dates, source refs)

### ai-agents
- Simple agent loop: think → act → observe → think...
- Tools: RAG search, Wiki search, web search (DuckDuckGo/Brave), MinIO files
- Tenant-scoped
- Progress logging (visible in portal)

## Data Flow

User → Portal → Core API → ai-agents/ai-core → ai-rag/ai-wiki/Web → LLM → Portal

## Prisma Models (new schema `pk_ai`)

- `AiProvider` — provider configs per tenant
- `AiChatSession` — chat history
- `AiDocument` — uploaded files (references MinIO)
- `AiDocumentChunk` — chunks with embeddings (pgvector)
- `AiWikiPage` — wiki page metadata
- `AiAgent` — agent definitions

## API Endpoints

All under `/api/v1/{tenant}/ai/`:

| Endpoint | Method | Description |
|---|---|---|
| `chat` | POST | Chat with streaming response |
| `chat/{id}` | GET | Chat history |
| `documents` | POST/GET | Upload/list documents for RAG |
| `wiki/pages` | GET | List wiki pages |
| `wiki/pages/{id}` | GET/PUT | Read/update wiki page |
| `wiki/ingest` | POST | Ingest source into wiki |
| `wiki/lint` | POST | Trigger wiki health-check |
| `agents` | POST/GET | Create/list agents |
| `agents/{id}/run` | POST | Execute agent |
| `providers` | GET | List configured LLM providers |

## Testing

- Unit: mock LLM responses, test each engine in isolation
- Integration: MinIO + pgvector + test tenant, full RAG and Wiki cycles
- E2E: docker-compose with Ollama (local LLM), complete chat → RAG → Wiki → Agent

## Future

- Deep Research (multi-step research agent)
- Code execution sandbox (Docker)
- LlamaParse for better document parsing
- Voice mode
- MCP tool support for agents
