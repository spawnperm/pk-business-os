# Литературный дом — PK Business OS

Портал Литературного музея Пермского края. Первый tenant на платформе PK Business OS.

## Быстрый старт

```bash
# 1. Запустить все сервисы
docker compose up -d

# 2. Создать tenant
curl -X POST http://localhost:4000/api/v1/admin/tenants \
  -H "Content-Type: application/json" \
  -d '{"key":"lit_house","name":"Литературный дом","schema":"lit_house_data","domain":"litdom.ru"}'

# 3. Зарегистрировать плагины
curl -X POST http://localhost:4000/api/v1/admin/plugins/register

# 4. Активировать membership плагин
curl -X POST http://localhost:4000/api/v1/admin/plugins/activate \
  -H "Content-Type: application/json" \
  -d '{"tenant":"lit_house","plugins":["membership"]}'

# 5. Открыть портал
open http://localhost:3000
```

## API Endpoints

| Endpoint | Description |
|---|---|
| `GET /api/v1/health` | Health check |
| `GET /api/v1/admin/tenants` | List tenants |
| `POST /api/v1/admin/tenants` | Create tenant |
| `GET /api/v1/admin/plugins` | List plugins |
| `POST /api/v1/admin/plugins/register` | Register plugins |
| `POST /api/v1/admin/plugins/activate` | Activate plugins for tenant |
| `POST /api/v1/lit_house/members` | Join club |
| `GET /api/v1/lit_house/members` | List members |
| `GET /api/v1/lit_house/objects` | List business objects |
| `POST /api/v1/lit_house/objects` | Create business object |

## Project Structure

```
packages/
├── core/          # PK Business OS Core (NestJS + Prisma)
├── plugins/       # Plugin directory
│   └── membership/  # Membership plugin
└── portal/        # Next.js portal frontend
```
