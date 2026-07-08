/** A message in a chat conversation. */
export interface ChatMessage {
  /** Role of the message author. */
  role: 'system' | 'user' | 'assistant';
  /** Text content of the message. */
  content: string;
}

/** Options for a chat completion request. */
export interface ChatCompletionOptions {
  /** Model identifier to use for completion. */
  model: string;
  /** Conversation messages to send to the model. */
  messages: ChatMessage[];
  /** Sampling temperature (0-2). Higher values produce more random outputs. */
  temperature?: number;
  /** Maximum number of tokens to generate. */
  maxTokens?: number;
  /** Optional abort signal to cancel the request. */
  signal?: AbortSignal;
}

/** Interface for LLM provider implementations. */
export interface ILLMProvider {
  /** Display name of the provider. */
  readonly name: string;
  /** Send a completion request and return the full response text. */
  complete(opts: ChatCompletionOptions): Promise<string>;
  /**
   * Send a completion request and stream response chunks via callback.
   * @returns The full concatenated response text.
   */
  stream(
    opts: ChatCompletionOptions,
    onChunk: (chunk: string) => void,
  ): Promise<string>;
}
