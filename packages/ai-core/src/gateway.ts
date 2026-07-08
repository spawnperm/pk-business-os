import type { ILLMProvider, ChatCompletionOptions } from './provider.interface';
import { OpenAIProvider } from './providers/openai';
import { AnthropicProvider } from './providers/anthropic';
import { OllamaProvider } from './providers/ollama';

/** Configuration for registering a provider with the gateway. */
export interface ProviderConfig {
  /** Provider identifier (e.g. 'openai', 'anthropic', 'ollama'). */
  name: string;
  /** API key for authentication. */
  apiKey?: string;
  /** Base URL for the provider API. */
  baseUrl?: string;
  /** Default model to use for this provider. */
  model: string;
  /** Priority order (lower values are preferred). */
  priority: number;
}

type ProviderConstructor = new (config?: any) => ILLMProvider;

const PROVIDER_MAP: Record<string, ProviderConstructor> = {
  openai: OpenAIProvider,
  anthropic: AnthropicProvider,
  ollama: OllamaProvider,
};

/** Gateway that routes completion requests to configured LLM providers by priority. */
export class AiGateway {
  private providers: Map<string, ILLMProvider> = new Map();
  private priorities: { name: string; model: string; priority: number }[] = [];

  /**
   * Configure providers with their respective settings.
   * Providers are sorted by priority (lower = preferred).
   * @throws If an unknown provider name is given.
   */
  configure(configs: ProviderConfig[]): void {
    this.providers.clear();
    this.priorities = [];

    const sorted = [...configs].sort((a, b) => a.priority - b.priority);

    for (const cfg of sorted) {
      const Ctor = PROVIDER_MAP[cfg.name];
      if (!Ctor) {
        throw new Error(`Unknown provider: ${cfg.name}`);
      }
      const provider = new Ctor({
        apiKey: cfg.apiKey,
        baseUrl: cfg.baseUrl,
      });
      this.providers.set(cfg.name, provider);
      this.priorities.push({ name: cfg.name, model: cfg.model, priority: cfg.priority });
    }
  }

  /**
   * Send a completion request to the highest-priority (or preferred) provider.
   * @throws If no configured provider is available.
   */
  async complete(
    opts: Omit<ChatCompletionOptions, 'model'> & { model?: string; preferredProvider?: string },
  ): Promise<string> {
    const selected = this.selectProvider(opts.preferredProvider);
    if (!selected) throw new Error('No configured provider available');

    const providerOpts: ChatCompletionOptions = {
      model: selected.model,
      messages: opts.messages,
      temperature: opts.temperature,
      maxTokens: opts.maxTokens,
      signal: opts.signal,
    };

    return selected.provider.complete(providerOpts);
  }

  /**
   * Send a streaming completion request to the highest-priority (or preferred) provider.
   * @param onChunk - Callback invoked with each text chunk as it arrives.
   * @returns The full concatenated response text.
   * @throws If no configured provider is available.
   */
  async stream(
    opts: Omit<ChatCompletionOptions, 'model'> & { model?: string; preferredProvider?: string },
    onChunk: (chunk: string) => void,
  ): Promise<string> {
    const selected = this.selectProvider(opts.preferredProvider);
    if (!selected) throw new Error('No configured provider available');

    const providerOpts: ChatCompletionOptions = {
      model: selected.model,
      messages: opts.messages,
      temperature: opts.temperature,
      maxTokens: opts.maxTokens,
      signal: opts.signal,
    };

    return selected.provider.stream(providerOpts, onChunk);
  }

  private selectProvider(preferred?: string): { provider: ILLMProvider; model: string } | null {
    for (const entry of this.priorities) {
      if (preferred && entry.name !== preferred) continue;
      const provider = this.providers.get(entry.name);
      if (provider) return { provider, model: entry.model };
    }
    return null;
  }
}
