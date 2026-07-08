import { Injectable } from '@nestjs/common';
import { AiGateway } from 'ai-core';
import { RagEngine, DocumentStore } from 'ai-rag';
import { WikiEngine, WikiStorage } from 'ai-wiki';
import { WikiLinter } from 'ai-wiki';
import { AgentRuntime, AgentTool, AutonomyLevel } from 'ai-agents';
import { PrismaService } from '../common/prisma.service';
import { EncryptionService } from '../common/encryption/encryption.service';
import { TenantContext } from '../multi-tenant/tenant-context';
import { DecisionsService } from '../decisions/decisions.service';
import { AgentsService } from '../agents/agents.service';

@Injectable()
export class AiService {
  private gateway = new AiGateway();
  private store = new Map<string, unknown>();
  private pages = new Map<string, string>();
  private indexContent = '';
  private logContent = '';

  private wikiStorage: WikiStorage = {
    readRaw: async (p) => this.store.get(`raw:${p}`) as string | null,
    writeRaw: async (p, c) => { this.store.set(`raw:${p}`, c); },
    listRaw: async () => [...this.store.keys()].filter(k => k.startsWith('raw:')).map(k => k.slice(4)),
    readPage: async (n) => this.pages.get(n) || null,
    writePage: async (n, c) => { this.pages.set(n, c); },
    listPages: async () => [...this.pages.keys()],
    readIndex: async () => this.indexContent || null,
    writeIndex: async (c) => { this.indexContent = c; },
    appendLog: async (e) => { this.logContent += e + '\n'; },
  };

  private documentStore: DocumentStore = {
    searchEmbedding: async () => [],
    storeEmbedding: async (_documentId, _chunkIndex, _content, _embedding, _tenantKey) => {
      // In-memory store — override with Prisma-backed implementation for production
    },
  };

  private ragEngine: RagEngine;
  private wikiEngine: WikiEngine;
  private wikiLinter: WikiLinter;

  constructor(
    private prisma: PrismaService,
    private encryption: EncryptionService,
    private tenant: TenantContext,
    private decisions: DecisionsService,
    private agents: AgentsService,
  ) {
    this.ragEngine = new RagEngine(this.gateway, this.documentStore);
    this.wikiEngine = new WikiEngine(this.gateway, this.wikiStorage);
    this.wikiLinter = new WikiLinter(this.gateway, this.wikiStorage);
  }

  private get tenantKey(): string {
    return this.tenant.currentKey;
  }

  async loadProviders(): Promise<void> {
    const providers = await this.prisma.aiProvider.findMany({
      where: { tenantKey: this.tenantKey, isActive: true },
      orderBy: { priority: 'asc' },
    });
    this.gateway.configure(providers.map(p => {
      let apiKey: string | undefined;
      if (p.apiKey) {
        try {
          // Try to decrypt (handles both encrypted and plaintext keys)
          apiKey = this.encryption.decrypt(p.apiKey);
        } catch {
          // Plaintext key or legacy format — use as-is
          apiKey = p.apiKey;
        }
      }
      return {
        name: p.name,
        apiKey,
        baseUrl: p.baseUrl ?? undefined,
        model: p.model,
        priority: p.priority,
      };
    }));
  }

  async chat(messages: { role: string; content: string }[], onChunk?: (chunk: string) => void): Promise<string> {
    await this.loadProviders();
    const msgs = messages.map(m => ({ role: m.role as any, content: m.content }));
    if (onChunk) return this.gateway.stream({ messages: msgs }, onChunk);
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

  async listWikiPages(): Promise<string[]> {
    return this.wikiStorage.listPages();
  }

  async wikiIngest(sourcePath: string, content: string): Promise<void> {
    await this.loadProviders();
    return this.wikiEngine.ingest(sourcePath, content);
  }

  async wikiLint(): Promise<string[]> {
    await this.loadProviders();
    return this.wikiLinter.lint();
  }

  async agentRun(goal: string, role?: string, autonomyLevel?: number, context?: string): Promise<string> {
    await this.loadProviders();

    const level = (autonomyLevel ?? 1) as AutonomyLevel;
    const tools = this.createTools();

    let agentLevel = level;
    if (role) {
      const predefined = this.agents.getPredefined(role);
      if (predefined) {
        agentLevel = (autonomyLevel ?? predefined.defaultAutonomyLevel) as AutonomyLevel;
      }
    }

    const fullGoal = context ? `${goal}\n\nContext: ${context}` : goal;

    const runtime = new AgentRuntime(this.gateway, tools, 10);
    return runtime.run(fullGoal, undefined, agentLevel);
  }

  private createTools(): AgentTool[] {
    const self = this;
    return [
      {
        name: 'rag',
        description: 'Search documents for information',
        execute: (q: string) => self.ragAnswer(q),
        type: 'read',
      },
      {
        name: 'wiki',
        description: 'Search the knowledge wiki',
        execute: (q: string) => self.wikiQuery(q),
        type: 'read',
      },
      {
        name: 'create_decision',
        description: 'Propose a decision for approval. Input: JSON with objectId, field, newValue, reason, optional rationale and ruleId.',
        execute: async (input: string) => {
          try {
            const parsed = JSON.parse(input);
            const decision = await self.decisions.create(
              parsed.objectId,
              {
                field: parsed.field,
                newValue: parsed.newValue,
                reason: parsed.reason,
                rationale: parsed.rationale,
                ruleId: parsed.ruleId,
              },
              'agent',
              'AiAgent',
            );
            return `Decision created: ${decision.id} (status: ${decision.status})`;
          } catch (err) {
            return `Error creating decision: ${err instanceof Error ? err.message : String(err)}`;
          }
        },
        type: 'write',
      },
    ];
  }
}
