# Four Quick Wins Design

**Date**: 2026-07-07
**Context**: Исследование 7 репозиториев (NocoBase, Memanto, Headroom, Ruflo, Prisma, Onyx, Mastodon) выявило 4 quick wins для PK Business OS.

---

## 1. Typed Memory in WikiEngine

### Цель
Добавить типизированную семантическую память в WikiEngine по образцу Memanto (13 типов). Улучшить категоризацию, фильтрацию, кэширование и **заменить in-memory storage на MinIO**.

### Изменения

**WikiStorage** — добавить реализацию через MinIO:
- Новый файл `packages/ai-wiki/src/minio-storage.ts` — `MinioWikiStorage implements WikiStorage`
- Путь в MinIO: `tenants/{tenantKey}/wiki/{raw|pages|index.md|log.md}`
- Методы:
  - `readRaw(path)` → `getObject(bucket, path).toString()`
  - `writeRaw(path, content)` → `putObject(bucket, path, content)`
  - `listRaw()` → `listObjects(bucket, prefix).map(o => o.name)`
  - `readPage(name)` → то же через `pages/` prefix
  - `writePage(name, content)` → то же через `pages/` prefix
  - `listPages()` → `listObjects(bucket, 'pages/')`
  - `readIndex()` → `getObject(bucket, 'index.md')`
  - `writeIndex(content)` → `putObject(bucket, 'index.md', content)`
  - `appendLog(entry)` → читает текущий log → добавляет entry → пишет обратно
- Bucket: единый `pk-wiki` с prefix `tenants/{tenantKey}/wiki/`
- Config: `MINIO_ENDPOINT`, `MINIO_PORT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `MINIO_BUCKET` (env, default `pk-wiki`)
- Добавить npm-зависимость `minio` в `packages/ai-wiki/package.json`

**WikiEngine** (`packages/ai-wiki/src/wiki.engine.ts`):
- Добавить тип `MemoryType = 'instruction' | 'fact' | 'decision' | 'goal' | 'preference' | 'relationship' | 'event' | 'learning' | 'observation' | 'artifact' | 'error' | 'context' | 'commitment'`
- `writePage()` — проверять/добавлять `type` в YAML frontmatter (если type не указан, по умолчанию `'fact'`)
- `query(question, type?)` — новый опциональный параметр `type` для фильтрации страниц по типу
- `remember(type, content, tags?)` — новый метод: создаёт страницу с указанным MemoryType + тегами
- `recall(query, type?)` — новый метод: сперва фильтрует страницы по type (если указан), затем передаёт в LLM с вопросом
- `ingest()` — проставлять memory type на основе содержимого (LLM-определение: отправить первые 500 символов + инструкцию "определи тип из списка")
- In-memory LRU кэш (Map с maxSize=50): `readPage()` кэширует прочитанные страницы, сбрасывает при `writePage()` для этого ключа

**WikiLinter** (`packages/ai-wiki/src/wiki.linter.ts`):
- `lint()` — при проверке учитывать type страницы

**WikiController** (`packages/core/src/ai/ai.controller.ts`):
- `POST /ai/wiki/remember` — новый endpoint
- `GET /ai/wiki/recall?query=&type=` — новый endpoint или query param к существующему
- `GET /ai/wiki/pages?type=` — добавить фильтрацию по типу

### Критерии успеха
- Страницы имеют type в frontmatter (YAML)
- `query(type)` возвращает только страницы нужного типа
- `remember()` создаёт новую типизированную страницу
- `recall()` комбинирует поиск + фильтрацию по типу
- Кэш работает: повторный `readPage()` не вызывает storage

---

## 2. Output Token Reduction в AiGateway

### Цель
Добавить механизм сокращения output-токенов по образцу Headroom (output shaper + effort routing). Минимальное изменение, нулевые внешние зависимости.

### Изменения

**AiGateway** (`packages/ai-core/src/gateway.ts`):
- Добавить интерфейс `EffortMode = 'auto' | 'low' | 'high'`
- В `ChatCompletionOptions` (в `provider.interface.ts`) добавить:
  ```typescript
  concise?: boolean;
  effort?: EffortMode;
  ```
- `complete()` и `stream()` — если `opts.concise`:
  - Найти последнее `user` сообщение в `messages`
  - Вставить перед ним system сообщение: *"Answer concisely. Do not restate context already shown. No preambles like 'Sure' or 'I can help'. Answer directly."*
- `effort: 'low'` — добавить system message: *"This is a routine step. Answer briefly."*
- `effort: 'high'` — никакого вмешательства (полный режим)
- Читать `GATEWAY_EFFORT` из env как значение по умолчанию для `effort`

**RagEngine** (`packages/ai-rag/src/rag.engine.ts`):
- В `answer()` передавать `concise: true, effort: 'low'`

**WikiEngine** (`packages/ai-wiki/src/wiki.engine.ts`):
- В `query()` передавать `concise: true` для ответов пользователю
- В `ingest()` передавать `effort: 'high'` для summarization (нужна полнота)

### Критерии успеха
- `concise: true` сокращает output на 15-30% в тестах
- Effort routing различает routine (<10% длины) и сложные ответы
- Никаких breaking changes в API

---

## 3. CCR Reversible Compression для RAG

### Цель
Сжимать RAG-контекст перед отправкой в LLM, хранить оригиналы чанков для retrieval по запросу. По образцу Headroom CCR.

### Изменения

**DocumentStore** (`packages/ai-rag/src/retriever.ts`):
- Добавить метод `getChunk(documentId: string, index: number): Promise<StoreChunk | null>`

**RagEngine** (`packages/ai-rag/src/rag.engine.ts`):
- `query()` — возвращать сжатые чанки: `{content: chunk.content.slice(0, 200) + '…[id=' + docId + ':' + index + ']', ...}`
- `retrieveFull(documentId: string, chunkIndex: number)` — новый публичный метод, возвращает полный чанк
- В `answer()` добавлять в system prompt: *"If a chunk appears truncated (marked with [...id=]), you may ask for the full content via retrieve_full."*
- `DocumentStore` уже хранит полные чанки (через `storeEmbedding()`) — `getChunk` просто достаёт их

**Системная интеграция**:
- `AiService` — добавить `ragRetrieveFull(documentId, chunkIndex)` → `ragEngine.retrieveFull()`
- `AiController` — `POST /ai/rag/retrieve` (опционально, для внешних вызовов)

### Критерии успеха
- Контекст в `answer()` сокращается минимум на 50-60% (200 chars vs полный чанк)
- `retrieveFull()` возвращает оригинал без изменений
- Тест проходит: сжатие → retrieve → сравнение с оригиналом

---

## 4. Conflict Detection при Ingest

### Цель
Автоматически проверять новые wiki-страницы на противоречия с существующими при создании/обновлении. По образцу Memanto conflict detection.

### Изменения

**WikiEngine** (`packages/ai-wiki/src/wiki.engine.ts`):
- Добавить метод `detectConflicts(name: string, newContent: string): Promise<{conflict: boolean, description?: string}>`
  - Внутри: `storage.listPages()` → читает до 5 страниц того же type (определяется из frontmatter `newContent`) → отправляет в LLM с промптом сравнения
- В `ingest()` — после `writePage()` вызывать `detectConflicts(name, pageContent)` с новой страницей
- При конфликте: писать в лог (`storage.appendLog()`), возвращать в ответе

**WikiLinter** (`packages/ai-wiki/src/wiki.linter.ts`):
- Улучшить `lint()`:
  - Проверять не только первые 5 страниц, а все страницы того же type
  - Использовать memory type для группировки (конфликты ищем внутри одного типа)
  - Возвращать не только строки, а структурированный объект `{type, page, description}`

**Формат ответа WikiEngine**:
```typescript
interface IngestResult {
  ok: boolean;
  page: string;
  conflicts?: { description: string; existingPages: string[] }[];
  warnings?: string[];
}
```

### Критерии успеха
- При создании противоречащей страницы — конфликт фиксируется
- Конфликт не блокирует создание (мягкая проверка)
- Conflict пишется в wiki log
- `lint()` возвращает структурированные конфликты с типом

---

## Implementation Order

1. **Typed Memory** — самое большое изменение, но fundament для остальных
2. **Output Token Reduction** — простое, независимое, быстрый эффект
3. **CCR for RAG** — зависит от DocumentStore, меняет только RagEngine
4. **Conflict Detection** — зависит от Typed Memory (группировка по типу)

## Files to Change

| File | Change |
|------|--------|
| `packages/ai-wiki/src/wiki.engine.ts` | 1, 2, 4 |
| `packages/ai-wiki/src/minio-storage.ts` | 1 (NEW — MinIO WikiStorage) |
| `packages/ai-wiki/src/wiki.linter.ts` | 1, 4 |
| `packages/ai-wiki/package.json` | 1 (add `minio` dep) |
| `packages/ai-core/src/provider.interface.ts` | 2 |
| `packages/ai-core/src/gateway.ts` | 2 |
| `packages/ai-rag/src/rag.engine.ts` | 2, 3 |
| `packages/ai-rag/src/retriever.ts` | 3 |
| `packages/core/src/ai/ai.service.ts` | 1, 3 (подключить MinioWikiStorage через env-флаг) |
| `packages/core/src/ai/ai.controller.ts` | 1 |
| `packages/core/src/ai/ai.module.ts` | 1 (если новые endpoint'ы) |
| `.env` | 1 (MINIO_* переменные) |

## Non-Goals
- Никаких внешних зависимостей (Headroom, Memanto SDK)
- Никаких изменений Prisma schema
- Никакого pgvector (CCR использует существующий DocumentStore)
- MinIO storage без bucket auto-creation (требуется создать bucket вручную или через docker-compose)
