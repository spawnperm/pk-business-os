-- PK Business OS — PostgreSQL Multi-Schema Initialization
-- Each tenant/service gets its own schema

-- pk schema — Business OS domain models (objects, events, decisions, rules, inbox)
CREATE SCHEMA IF NOT EXISTS pk;
GRANT ALL ON SCHEMA pk TO pk;

-- _core schema — multi-tenant system tables (tenants, plugins, migrations)
CREATE SCHEMA IF NOT EXISTS _core;
GRANT ALL ON SCHEMA _core TO pk;

-- pk_ai schema — AI layer (providers, sessions, RAG)
CREATE SCHEMA IF NOT EXISTS pk_ai;
GRANT ALL ON SCHEMA pk_ai TO pk;

-- lit_house_data — Literary House tenant data
CREATE SCHEMA IF NOT EXISTS lit_house_data;
GRANT ALL ON SCHEMA lit_house_data TO pk;

-- gitea — Gitea Git service database
CREATE DATABASE gitea;
GRANT ALL PRIVILEGES ON DATABASE gitea TO pk;

-- pgvector extension for AI embeddings
CREATE EXTENSION IF NOT EXISTS vector;
