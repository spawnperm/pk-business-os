import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { AiGateway } from 'ai-core';
import { WikiEngine, WikiLinter } from '../index';

class MapStorage {
  private raw = new Map<string, string>();
  private pages = new Map<string, string>();
  private index = '';
  private log = '';

  async readRaw(path: string): Promise<string | null> { return this.raw.get(path) ?? null; }
  async writeRaw(path: string, content: string): Promise<void> { this.raw.set(path, content); }
  async listRaw(): Promise<string[]> { return [...this.raw.keys()]; }
  async readPage(name: string): Promise<string | null> { return this.pages.get(name) ?? null; }
  async writePage(name: string, content: string): Promise<void> { this.pages.set(name, content); }
  async listPages(): Promise<string[]> { return [...this.pages.keys()]; }
  async readIndex(): Promise<string | null> { return this.index || null; }
  async writeIndex(content: string): Promise<void> { this.index = content; }
  async appendLog(entry: string): Promise<void> { this.log += entry + '\n'; }
}

describe('WikiEngine', () => {
  let gateway: AiGateway;
  let storage: MapStorage;
  let engine: WikiEngine;

  before(() => {
    gateway = new AiGateway();
    gateway.configure([{ name: 'openai', model: 'gpt-4', priority: 1 }]);
    // Mock fetch so AiGateway works without real API
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: '# Summary of test doc\n\nThis is a mock summary.' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    // Restore after test - use a cleanup approach
    (globalThis as any).__wikiOriginalFetch = originalFetch;
  });

  it('ingest creates page and updates index', async () => {
    storage = new MapStorage();
    engine = new WikiEngine(gateway, storage);

    await engine.ingest('docs/test-article.txt', 'Some raw content here.');

    // Verify raw was saved
    const raw = await storage.readRaw('docs/test-article.txt');
    assert.equal(raw, 'Some raw content here.');

    // Verify page was created
    const pages = await storage.listPages();
    assert.ok(pages.includes('docs_test-article.md'));

    // Verify index was updated
    const index = await storage.readIndex();
    assert.ok(index?.includes('docs_test-article'));
    assert.ok(index?.includes('| Page | Date | Description |'));
  });

  it('query returns LLM answer', async () => {
    storage = new MapStorage();
    engine = new WikiEngine(gateway, storage);

    await engine.ingest('doc.md', 'Wiki content');
    const answer = await engine.query('What is in the wiki?');
    assert.ok(answer.length > 0);
  });
});

describe('WikiLinter', () => {
  it('detects orphan pages', async () => {
    const gateway = new AiGateway();
    gateway.configure([{ name: 'openai', model: 'gpt-4', priority: 1 }]);
    const storage = new MapStorage();
    await storage.writePage('orphan.md', 'Orphan content');
    await storage.writeIndex('# Wiki Index\n\n| Page | Date | Description |\n|---|---|---|\n');

    const linter = new WikiLinter(gateway, storage);
    const issues = await linter.lint();
    assert.ok(issues.some(i => i.includes('orphan.md')));
  });
});
