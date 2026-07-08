import type { ILLMProvider, ChatCompletionOptions } from './provider.interface';
import { OpenAIProvider } from './providers/openai';
import { AnthropicProvider } from './providers/anthropic';
import { OllamaProvider } from './providers/ollama';

export interface ProviderConfig {
  name: string;
  apiKey?: string;
  baseUrl?: string;
  model: string;
  priority: number;
}

type ProviderConstructor = new (config?: any) => ILLMProvider;

const PROVIDER_MAP: Record<string, ProviderConstructor> = {
  openai: OpenAIProvider,
  anthropic: AnthropicProvider,
  ollama: OllamaProvider,
};

export class AiGateway {
  private providers: Map<string, ILLMProvider> = new Map();
  private priorities: { name: string; model: string; priority: number }[] = [];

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
