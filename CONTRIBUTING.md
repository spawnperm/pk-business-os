# Contributing to PK Business OS

## Настройка окружения

### Требования

- Node.js 22+
- npm 10+
- Docker + Docker Compose
- PostgreSQL 17 (или через Docker)

### Первый запуск

```bash
# 1. Клонировать репозиторий
git clone https://github.com/YOUR_ORG/pk.git
cd pk

# 2. Установить зависимости
npm install

# 3. Запустить БД
docker compose up -d postgres

# 4. Настроить core API
cd packages/core
cp .env.example .env  # если есть, иначе создать
npx prisma generate
npx prisma db push
npm run start:dev

# 5. Запустить portal (новый терминал)
cd packages/portal
npm run dev
```

## Стандарты кода

### Коммиты

Используем [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — новая функциональность
- `fix:` — исправление бага
- `spec:` — документация/спецификация
- `deploy:` — изменения деплоя/инфраструктуры
- `refactor:` — рефакторинг без изменения поведения
- `test:` — добавление/изменение тестов
- `chore:` — обслуживание кода

### TypeScript

- Используем `strict: true` в tsconfig
- Избегаем `any` — используем `unknown` + type narrowing
- Экспортируем типы через интерфейсы, не type aliases (для расширяемости)

### NestJS (core)

- Один модуль = одна директория с `*.module.ts`, `*.service.ts`, `*.controller.ts`
- Все DTO — в `common/dto/` с `class-validator` декораторами
- Все эндпоинты используют DTO + ValidationPipe
- Сервисы — Singleton scope, tenant context через AsyncLocalStorage

### Next.js (portal)

- Server Components по умолчанию, Client Components только при необходимости
- API-вызовы — через `src/lib/api.ts` (централизованный клиент)
- Состояния ошибок и загрузки — обязательны для каждого экрана
- Новые страницы — отдельный route, не монолит

## Тестирование

```bash
# Core API тесты
cd packages/core && npm test

# AI пакеты
cd packages/ai-core && npm test
cd packages/ai-rag && npm test
cd packages/ai-wiki && npm test
cd packages/ai-agents && npm test
```

Пишем тесты для:
- Всех сервисов (unit-тесты)
- Контроллеров (интеграционные)
- Граничных случаев (ошибки, пустые результаты)

## Code Review

1. Все изменения — через Pull Request в `master`
2. Перед PR убедиться, что тесты проходят
3. PR должен содержать описание изменений
4. Как минимум 1 approval перед merge

## Release Process

1. Накопить изменения в `master`
2. Создать tag `v*.*.*` (semver)
3. GitHub Actions соберёт и задеплоит
4. Обновить CHANGELOG.md
