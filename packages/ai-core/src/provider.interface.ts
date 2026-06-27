export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionOptions {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface ILLMProvider {
  readonly name: string;
  complete(opts: ChatCompletionOptions): Promise<string>;
  stream(
    opts: ChatCompletionOptions,
    onChunk: (chunk: string) => void,
  ): Promise<string>;
}
