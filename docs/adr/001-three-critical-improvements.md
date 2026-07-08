# ADR-001: Three Critical Architecture Improvements

**Date:** 2026-07-07
**Status:** Accepted

## Context
Audit of PK Business OS revealed 3 critical gaps:
1. No global exception filter (stack traces in production)
2. No API documentation
3. Decision model exists but no API
4. AiAgent model doesn't exist (ephemeral agents)
5. No autonomy governance for AI agents

## Decision 1: ExceptionFilter + Swagger

**Status:** Implemented

Global catch-all exception filter with environment-aware stack traces. Swagger OpenAPI docs mounted at /api/docs.

## Decision 2: Decision API with Provenance

**Status:** Implemented

Decision model extended with `rationale`, `sourceEventId`, `ruleId`, `proposedByAgent`. API provides create/approve/reject with transactional event sourcing.

## Decision 3: AiAgent Model + Autonomy Levels

**Status:** Implemented

New AiAgent Prisma model (pk_ai schema). 4 autonomy levels matching organizational governance:
- Level 0 (Adviser): analyze only, no tools
- Level 1 (Draft): read-only tools, write creates draft decisions
- Level 2 (Supervised): full tools, write creates pending decisions
- Level 3 (Auto): unrestricted tool access

## Consequences
- Decision provenance enables full audit trail
- Autonomy levels prevent unauthorized agent actions
- Swagger improves developer experience
- Exception filter improves production safety

## Related
- Decision model in Prisma schema (pk schema)
- AiAgent model in Prisma schema (pk_ai schema)
- AgentRuntime in ai-agents package
