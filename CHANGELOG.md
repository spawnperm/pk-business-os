# Changelog

## [Unreleased]

### Added
- Global ExceptionFilter with dev/prod stack handling
- Swagger API docs at /api/docs (OpenAPI 3.0)
- Decision API: POST/GET/PATCH endpoints with provenance fields
- DecisionsService with atomic transaction + event sourcing
- AiAgent Prisma model with autonomy levels (0-3)
- AgentsModule with predefined vertical agents (sales_followup, lead_qualifier, support_triage)
- AgentRuntime autonomy levels (0=adviser, 1=draft, 2=supervised, 3=auto)
- create_decision tool for AI agents (type: write)
- Role-based agent routing with autonomy level passthrough
- CORS_ORIGIN empty-string filter
- EventsService optional tenantId parameter

### Changed
- Refactored AgentRuntime.run() signature (added autonomyLevel param)
- AiService now injects DecisionsService + AgentsService
- CORS origin parsing: added .filter(Boolean) for empty strings

### Fixed
- Removed unused Request import in GlobalExceptionFilter
- Fixed test isolation (process.env.NODE_ENV cleanup between tests)
- Removed unused EventsService dependency from DecisionsService
- Renamed defaultAutonomy to defaultAutonomyLevel in AgentConfig
- Added tenant isolation check to updateAutonomy()
