import type { ILLMProvider, ChatCompletionOptions } from '../provider.interface';

interface OpenAIConfig {
  apiKey?: string;
  baseUrl?: string;
}

/** LLM provider using the OpenAI API. */
export class OpenAIProvider implements ILLMProvider {
  readonly name = 'openai';
  private apiKey: string;
  private baseUrl: string;

  /** @param config - Optional overrides for API key and base URL. */
  constructor(config?: OpenAIConfig) {
    this.apiKey = config?.apiKey ?? process.env.OPENAI_API_KEY ?? '';
    this.baseUrl = config?.baseUrl ?? 'https://api.openai.com/v1';
  }

  /**
   * Send a non-streaming chat completion request.
   * @throws If the API returns a non-OK status or an unexpected response format.
   */
  async complete(opts: ChatCompletionOptions): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        temperature: opts.temperature,
        max_tokens: opts.maxTokens,
      }),
      signal: opts.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`OpenAI API error ${response.status}: ${body}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('OpenAI: unexpected response format');
    return content;
  }

  /**
   * Send a streaming chat completion request.
   * @param onChunk - Callback invoked with each text delta.
   * @returns The full concatenated response text.
   * @throws If the API returns a non-OK status.
   */
  async stream(
    opts: ChatCompletionOptions,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        temperature: opts.temperature,
        max_tokens: opts.maxTokens,
        stream: true,
      }),
      signal: opts.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`OpenAI API error ${response.status}: ${body}`);
    }

    return this.parseSSEStream(response, onChunk);
  }

  private async parseSSEStream(
    response: Response,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    if (!response.body) throw new Error('OpenAI: no response body');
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
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            fullContent += delta;
            onChunk(delta);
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
      Authorization: `Bearer ${this.apiKey}`,
    };
  }
}
