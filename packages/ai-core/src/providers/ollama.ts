import type { ILLMProvider, ChatCompletionOptions } from '../provider.interface';

interface OllamaConfig {
  baseUrl?: string;
}

/** LLM provider using a local Ollama instance. */
export class OllamaProvider implements ILLMProvider {
  readonly name = 'ollama';
  private baseUrl: string;

  /** @param config - Optional override for the Ollama base URL. */
  constructor(config?: OllamaConfig) {
    this.baseUrl = config?.baseUrl ?? 'http://localhost:11434';
  }

  /**
   * Send a non-streaming chat request.
   * @throws If the API returns a non-OK status or an unexpected response format.
   */
  async complete(opts: ChatCompletionOptions): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        temperature: opts.temperature,
        stream: false,
      }),
      signal: opts.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Ollama API error ${response.status}: ${body}`);
    }

    const data = await response.json();
    const content = data?.message?.content;
    if (typeof content !== 'string') throw new Error('Ollama: unexpected response format');
    return content;
  }

  /**
   * Send a streaming chat request.
   * @param onChunk - Callback invoked with each text chunk.
   * @returns The full concatenated response text.
   * @throws If the API returns a non-OK status.
   */
  async stream(
    opts: ChatCompletionOptions,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        temperature: opts.temperature,
        stream: true,
      }),
      signal: opts.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Ollama API error ${response.status}: ${body}`);
    }

    return this.parseNDJSONStream(response, onChunk);
  }

  private async parseNDJSONStream(
    response: Response,
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    if (!response.body) throw new Error('Ollama: no response body');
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
        if (!trimmed) continue;

        try {
          const parsed = JSON.parse(trimmed);
          const content = parsed.message?.content;
          if (content) {
            fullContent += content;
            onChunk(content);
          }
        } catch {
          // skip malformed JSON lines
        }
      }
    }

    return fullContent;
  }
}
