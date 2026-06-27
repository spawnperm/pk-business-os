import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { AiGateway } from '../gateway';

describe('AiGateway', () => {
  let originalFetch: typeof globalThis.fetch;

  before(() => {
    originalFetch = globalThis.fetch;
    globalThis.fetch = async (url: RequestInfo | URL, init?: RequestInit) => {
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
      const urlStr = typeof url === 'string' ? url : url.toString();

      let responseBody: string | ReadableStream;

      if (body.stream) {
        let sseData: string;
        if (urlStr.includes('anthropic')) {
          sseData = `data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hello"}}\n\n`;
        } else {
          sseData = `data: ${JSON.stringify({ choices: [{ delta: { content: 'Hello' } }] })}\n\ndata: [DONE]\n\n`;
        }
        responseBody = new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(sseData));
            controller.close();
          },
        });
      } else if (urlStr.includes('anthropic')) {
        responseBody = JSON.stringify({ content: [{ text: 'Hello from mock!' }] });
      } else if (urlStr.includes('ollama')) {
        responseBody = JSON.stringify({ message: { content: 'Hello from mock!' } });
      } else {
        responseBody = JSON.stringify({ choices: [{ message: { content: 'Hello from mock!' } }] });
      }

      return new Response(responseBody, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };
  });

  after(() => {
    globalThis.fetch = originalFetch;
  });

  it('configures providers and calls complete()', async () => {
    const gateway = new AiGateway();
    gateway.configure([
      { name: 'openai', model: 'gpt-4', priority: 1 },
    ]);

    const result = await gateway.complete({
      model: 'gpt-4',
      messages: [{ role: 'user', content: 'Hello' }],
    });

    assert.equal(result, 'Hello from mock!');
  });

  it('selects provider by preferred name', async () => {
    const gateway = new AiGateway();
    gateway.configure([
      { name: 'anthropic', model: 'claude-3', priority: 2 },
      { name: 'openai', model: 'gpt-4', priority: 1 },
    ]);

    const result = await gateway.complete({
      model: 'claude-3',
      messages: [{ role: 'user', content: 'Hello' }],
      preferredProvider: 'anthropic',
    });

    assert.equal(result, 'Hello from mock!');
  });

  it('throws when no provider is configured', async () => {
    const gateway = new AiGateway();
    await assert.rejects(
      () =>
        gateway.complete({
          model: 'gpt-4',
          messages: [{ role: 'user', content: 'Hello' }],
        }),
      { message: 'No configured provider available' },
    );
  });

  it('throws on non-200 HTTP status', async () => {
    const gateway = new AiGateway();
    gateway.configure([{ name: 'openai', model: 'gpt-4', priority: 1 }]);

    const savedFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response('Rate limit', { status: 429 });
    await assert.rejects(
      () => gateway.complete({ model: 'gpt-4', messages: [{ role: 'user', content: 'Hi' }] }),
      (err: any) => err.message.includes('429'),
    );
    globalThis.fetch = savedFetch;
  });

  it('stream() calls onChunk with deltas', async () => {
    const gateway = new AiGateway();
    gateway.configure([
      { name: 'openai', model: 'gpt-4', priority: 1 },
    ]);

    const chunks: string[] = [];
    const result = await gateway.stream(
      { model: 'gpt-4', messages: [{ role: 'user', content: 'Hi' }] },
      (chunk) => chunks.push(chunk),
    );

    assert.equal(result, 'Hello');
    assert.deepEqual(chunks, ['Hello']);
  });
});
