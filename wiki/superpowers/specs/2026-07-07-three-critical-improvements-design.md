# Three Critical Improvements Design

**Date**: 2026-07-07
**Context**: Аудит PK Business OS по 6 измерениям + анализ видео «Business OS: от автоматизации к ядру». Приоритет: Decision provenance, AiAgent с governance, ExceptionFilter + Swagger.

---

## 1. Decision API + Provenance

### Цель
Создать полноценный API для `Decision` модели с provenance-полями (rationale, sourceEventId, ruleId). Обеспечить связь «агент предлагает → ядро записывает → человек одобряет → инструмент исполняет → ядро логирует».

### Изменения

**Prisma schema** (`packages/core/prisma/schema.prisma`):
```prisma
model Decision {
  id               String          @id @default(uuid())
  objectId         String
  object           BusinessObject  @relation(fields: [objectId], references: [id])
  field            String
  oldValue         Json?
  newValue         Json
  reason           String
  rationale        String?         // NEW: почему принято такое решение
  sourceEventId    String?         // NEW: ссылка на Event, вызвавший решение
  ruleId           String?         // NEW: по какому правилу
  proposedBy       String          // кто предложил (userId или agentRole)
  proposedByAgent  String?         // NEW: имя/role агента, если предложено агентом
  approvedBy       String?         // кто одобрил
  status           String          @default("pending") // pending | draft | approved | rejected
  validUntil       DateTime?
  createdAt        DateTime        @default(now())
  @@index([objectId])
  @@index([status])
  @@index([objectId, status])
  @@map("decisions")
  @@schema("pk")
}
```

**Новый DTO** (`packages/core/src/common/dto/create-decision.dto.ts`):
```typescript
export class CreateDecisionDto {
  @IsString()
  field!: string;

  @IsNotEmpty()
  newValue!: any;

  @IsString()
  reason!: string;

  @IsOptional()
  @IsString()
  rationale?: string;

  @IsOptional()
  @IsString()
  ruleId?: string;
}
```

**Новый DecisionsModule**:
- `packages/core/src/decisions/decisions.module.ts`
- `packages/core/src/decisions/decisions.service.ts`
- `packages/core/src/decisions/decisions.controller.ts`

**DecisionsService**:
- `create(objectId, dto, actor)` — создаёт Decision + автоматически Event(`decision.created`)
- `findByObject(objectId)` — все решения объекта с сортировкой по createdAt desc
- `findByStatus(status)` — фильтр по статусу (для брифингов)
- `approve(id, approvedBy)` — status → `approved` + Event(`decision.approved`)
- `reject(id, approvedBy, reason?)` — status → `rejected` + Event(`decision.rejected`)

**DecisionsController**:
| Method | Path | Описание |
|--------|------|----------|
| POST | `/objects/:objectId/decisions` | Создать решение |
| GET | `/objects/:objectId/decisions` | Список решений объекта |
| GET | `/decisions?status=pending` | Все решения по статусу |
| PATCH | `/decisions/:id/approve` | Одобрить |
| PATCH | `/decisions/:id/reject` | Отклонить с причиной |

**Атомарность**: `create()` использует Prisma transaction для Decision + Event.

### Критерии успеха
- `POST /objects/:id/decisions` создаёт Decision + Event атомарно
- `GET /objects/:id/decisions` возвращает массив с provenance-полями
- `PATCH /decisions/:id/approve` меняет статус и создаёт Event
- Тесты: create, approve, reject, findByObject, notFound, validation

---

## 2. AiAgent Model + Autonomy Levels

### Цель
Создать Prisma-модель для AI-агентов с уровнями автономности (0-3) и предсобранными вертикальными агентами (SalesFollowup, LeadQualifier).

### Изменения

**Prisma schema** (`packages/core/prisma/schema.prisma`):
```prisma
model AiAgent {
  id            String   @id @default(uuid())
  tenantKey     String
  role          String              // "sales_followup" | "lead_qualifier" | "support_triage"
  type          String              // "vertical" | "universal"
  autonomyLevel Int      @default(1) // 0=adviser, 1=draft, 2=supervised, 3=auto
  tools         Json     @default("[]")   // ["wiki", "crm", "email", "web-search"]
  instructions  String?             // системный промпт агента
  config        Json     @default("{}")   // { "maxFollowups": 3, "responseDelayMs": 86400000 }
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  @@index([tenantKey, role])
  @@index([tenantKey, isActive])
  @@map("ai_agents")
  @@schema("pk_ai")
}
```

**Autonomy levels** в `AgentRuntime` (`packages/ai-agents/src/agent.runtime.ts`):
```typescript
type AutonomyLevel = 0 | 1 | 2 | 3;
// 0 = adviser: только анализ, без tools, возвращает observation
// 1 = draft: готовит черновик решения (создаёт Decision со status=draft)
// 2 = supervised: выполняет read-only tools, для write создаёт Decision(status=pending)
// 3 = auto: выполняет безопасные действия без согласования
```

**AgentRuntime.run()** — изменяем:
- Принимает `autonomyLevel` в опциях
- `level 0`: отключает tools, только LLM-анализ
- `level 1`: tools работают, но write-действия → Decision(draft)
- `level 2`: read-tools выполняются, write → Decision(pending)
- `level 3`: tools работают без ограничений

**Predefined agents** (конфиги в коде):
```typescript
const PREDEFINED_AGENTS = {
  sales_followup: {
    type: 'vertical',
    tools: ['wiki', 'crm-read', 'email-draft'],
    instructions: 'You are a sales followup agent. After a meeting or demo, ...',
    defaultAutonomy: 2,
  },
  lead_qualifier: {
    type: 'vertical',
    tools: ['web-search', 'wiki', 'crm-read'],
    instructions: 'You qualify inbound leads by researching the company...',
    defaultAutonomy: 1,
  },
};
```

**Новый AgentsModule**:
- `packages/core/src/agents/agents.module.ts`
- `packages/core/src/agents/agents.service.ts`
- `packages/core/src/agents/agents.controller.ts`

**AgentsService**:
- `run(role, goal, context?)` — находит/создаёт агента, запускает AgentRuntime с его уровнем
- `list(tenantKey)` — список агентов
- `create(dto)` — создать кастомного агента
- `updateAutonomy(id, level)` — изменить уровень

**AgentsController**:
| Method | Path | Описание |
|--------|------|----------|
| POST | `/agents/:role/run` | Запустить вертикального агента |
| GET | `/agents` | Список агентов |
| POST | `/agents` | Создать кастомного агента |
| PATCH | `/agents/:id/autonomy` | Изменить уровень |

**Integration**: AiService.createTools() добавляет tool для создания Decision:
```typescript
{
  name: 'create_decision',
  description: 'Create a decision record for approval. Use when proposing a change.',
  execute: async (input) => {
    // calls DecisionsService.create() via injected reference
  }
}
```

### Критерии успеха
- `POST /agents/sales_followup/run` выполняет агента с autonomy=2
- На уровне 1 не выполняет write-действия, а создаёт Decision(draft)
- На уровне 3 выполняет read-actions без ограничений
- Тесты: run с каждым уровнем, create, updateAutonomy, predefined configs

---

## 3. ExceptionFilter + Swagger

### Цель
Добавить глобальный обработчик исключений (без stack trace в production) и OpenAPI документацию.

### Изменения

**Новый файл**: `packages/core/src/common/filters/global-exception.filter.ts`:
```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const isProduction = process.env.NODE_ENV === 'production';

    let status = 500;
    let message = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object') {
        message = (res as any).message || message;
        error = (res as any).error || error;
      }
    }

    console.error(`[${new Date().toISOString()}] ${request.method} ${request.url} ${status}: ${message}`);

    response.status(status).json({
      statusCode: status,
      message: isProduction && status === 500 ? 'Internal server error' : message,
      error: isProduction && status === 500 ? 'Internal Server Error' : error,
      ...(isProduction ? {} : { stack: exception instanceof Error ? exception.stack : undefined }),
    });
  }
}
```

**main.ts**:
```typescript
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  // ... existing code ...

  app.useGlobalFilters(new GlobalExceptionFilter());

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('PK Business OS API')
    .setDescription('Business Operating System for Literary House')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // ... rest ...
}
```

**Зависимость**: добавить `@nestjs/swagger` в `packages/core/package.json`

### Критерии успеха
- 500 ошибка в production: `{ statusCode: 500, message: "Internal server error" }` — без stack
- 500 ошибка в development: `{ statusCode: 500, message, stack }`
- Валидационные ошибки (400): возвращаются с деталями в любом режиме
- `GET /api/docs` открывает Swagger UI

---

## Implementation Order

1. **ExceptionFilter + Swagger** — независимое, ~50 строк
2. **Decision API** — база для provenance, нужна агентам
3. **AiAgent** — зависит от Decision API

## Files to Change

| File | Change |
|------|--------|
| `packages/core/prisma/schema.prisma` | 1, 2 (Decision поля + AiAgent model) |
| `packages/core/src/common/dto/create-decision.dto.ts` | 1 (NEW) |
| `packages/core/src/decisions/` | 1 (NEW module, service, controller) |
| `packages/core/src/common/filters/global-exception.filter.ts` | 3 (NEW) |
| `packages/core/src/main.ts` | 3 (ExceptionFilter + Swagger) |
| `packages/core/src/app.module.ts` | 1, 2 (import DecisionsModule, AgentsModule) |
| `packages/core/package.json` | 3 (add @nestjs/swagger) |
| `packages/core/src/agents/` | 2 (NEW module, service, controller) |
| `packages/ai-agents/src/agent.runtime.ts` | 2 (autonomyLevel) |
| `packages/core/src/ai/ai.service.ts` | 2 (add decision tool) |
| `packages/core/src/ai/ai.module.ts` | 2 |
| `packages/core/src/events/events.service.ts` | 1 (добавить tenant context) |

## Non-Goals
- Никаких изменений в portal или ai-rag/ai-wiki
- Никакой UI для управления агентами (только API)
- Никакой персистентной памяти агентов (только базовый config)
- Никакого webhook/email уведомления при Decision (будет в следующей итерации)
