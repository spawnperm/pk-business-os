import type { ILLMProvider, ChatCompletionOptions } from '../provider.interface';

interface AnthropicConfig {
  apiKey?: string;
  baseUrl?: string;
}

/** LLM provider using the Anthropic API. */
export class AnthropicProvider implements ILLMProvider {
  readonly name = 'anthropic';
  private apiKey: string;
  private baseUrl: string;

  /** @param config - Optional overrides for API key and base URL. */
  constructor(config?: AnthropicConfig) {
    this.apiKey = config?.apiKey ?? process.env.ANTHROPIC_API_KEY ?? '';
    this.baseUrl = config?.baseUrl ?? 'https://api.anthropic.com/v1';
  }

  /**
   * Send a non-streaming messages request.
   * @throws If the API returns a non-OK status or an unexpected response format.
   */
  async complete(opts: ChatCompletionOptions): Promise<string> {
    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        model: opts.model,
        messages: this.toAnthropicMessages(opts.messages),
        system: this.extractSystemPrompt(opts.messages),
        temperature: opts.temperature,
        max_tokens: opts.maxTokens ?? 1024,
      }),
      signal: opts.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Anthropic API error ${response.status}: ${body}`);
    }

    const data = await response.json();
    const content = data?.content?.map((block: any) => block.text).join('');
    if (typeof content !== 'string') throw new Error('Anthropic: unexpected response format');
    return content;
  }

  /**
   * Send a streaming messages request.
   * @param onChunk - Callback invoked with each text delta.
   * @returns The full concatenated response text.
   * @throws If the API returns a non-OK status.
   */
  async stream(
    opts: ChatCompletionOptions,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        model: opts.model,
        messages: this.toAnthropicMessages(opts.messages),
        system: this.extractSystemPrompt(opts.messages),
        temperature: opts.temperature,
        max_tokens: opts.maxTokens ?? 1024,
        stream: true,
      }),
      signal: opts.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Anthropic API error ${response.status}: ${body}`);
    }

    return this.parseSSEStream(response, onChunk);
  }

  private async parseSSEStream(
    response: Response,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    if (!response.body) throw new Error('Anthropic: no response body');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullContent = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data: ')) continue;
        const data = trimmed.slice(6);

        try {
          const parsed = JSON.parse(data);
          if (
            parsed.type === 'content_block_delta' &&
            parsed.delta?.type === 'text_delta' &&
            parsed.delta.text
          ) {
            fullContent += parsed.delta.text;
            onChunk(parsed.delta.text);
          }
        } catch {
          // skip malformed JSON lines
        }
      }
    }

    return fullContent;
  }

  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'x-api-key': this.apiKey,
      'anthropic-version': '2023-06-01',
    };
  }

  private toAnthropicMessages(
    messages: ChatCompletionOptions['messages'],
  ): { role: string; content: string }[] {
    return messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }));
  }

  private extractSystemPrompt(
    messages: ChatCompletionOptions['messages'],
  ): string | undefined {
    const sys = messages.find((m) => m.role === 'system');
    return sys?.content;
  }
}
