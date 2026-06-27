import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { AiGateway } from 'ai-core';
import { AgentRuntime, AgentTool } from '../agent.runtime';

describe('AgentRuntime', () => {
  let originalFetch: typeof globalThis.fetch;
  let callCount = 0;

  before(() => {
    callCount = 0;
    originalFetch = globalThis.fetch;
    globalThis.fetch = async (_url: RequestInfo | URL, init?: RequestInit) => {
      callCount++;
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
      const responseBody =
        callCount === 1
          ? JSON.stringify({ choices: [{ message: { content: 'TOOL: wiki | What is X?' } }] })
          : JSON.stringify({ choices: [{ message: { content: 'FINAL: X is something.' } }] });
      return new Response(responseBody, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };
  });

  after(() => {
    globalThis.fetch = originalFetch;
  });

  it('should call the LLM and use tools', async () => {
    const gateway = new AiGateway();
    gateway.configure([
      { name: 'openai', model: 'gpt-4', priority: 1 },
    ]);

    const wikiTool: AgentTool = {
      name: 'wiki',
      description: 'Search the wiki',
      execute: async (input: string) => `Wiki result for: ${input}`,
    };

    const runtime = new AgentRuntime(gateway, [wikiTool]);
    const result = await runtime.run('What is X?');

    assert.ok(result.includes('TOOL:'), 'response should contain tool call');
    assert.ok(result.includes('FINAL:'), 'response should contain final answer');
    assert.equal(callCount, 2, 'should make exactly 2 LLM calls');
  });
});
