/**
 * ai-core — Unified LLM provider gateway.
 *
 * Exports a priority-based gateway and provider interfaces for OpenAI,
 * Anthropic, and Ollama completions.
 */
export { AiGateway } from './gateway';
export type { ProviderConfig } from './gateway';
export type { ILLMProvider, ChatMessage, ChatCompletionOptions } from './provider.interface';
