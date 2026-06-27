import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { AiGateway } from 'ai-core';
import { RagEngine, DocumentStore } from 'ai-rag';
import { WikiEngine, WikiStorage } from 'ai-wiki';
import { WikiLinter } from 'ai-wiki';
import { AgentRuntime, AgentTool } from 'ai-agents';
import { PrismaService } from '../common/prisma.service';

@Injectable({ scope: Scope.REQUEST })
export class AiService {
  private gateway = new AiGateway();
  private store = new Map<string, any>();
  private pages = new Map<string, string>();
  private indexContent = '';
  private logContent = '';

  private wikiStorage: WikiStorage = {
    readRaw: async (p) => this.store.get(`raw:${p}`) || null,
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
  };

  private ragEngine: RagEngine;
  private wikiEngine: WikiEngine;
  private wikiLinter: WikiLinter;
  private agentRuntime: AgentRuntime;

  constructor(
    private prisma: PrismaService,
    @Inject(REQUEST) private request: Request,
  ) {
    this.ragEngine = new RagEngine(this.gateway, this.documentStore);
    this.wikiEngine = new WikiEngine(this.gateway, this.wikiStorage);
    this.wikiLinter = new WikiLinter(this.gateway, this.wikiStorage);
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

  private createTools(): AgentTool[] {
    const self = this;
    return [
      { name: 'rag', description: 'Search documents for information', execute: (q) => self.ragAnswer(q) },
      { name: 'wiki', description: 'Search the knowledge wiki', execute: (q) => self.wikiQuery(q) },
    ];
  }
}
