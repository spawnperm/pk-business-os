/** Generates vector embeddings for text inputs. */
export interface Embedder {
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}

interface OpenAIEmbeddingResponse {
  data: { index: number; embedding: number[] }[];
}

/** Produces embeddings via the OpenAI Embeddings API. */
export class OpenAIEmbedder implements Embedder {
  private apiKey: string;
  private model: string;

  /**
   * @param apiKey - OpenAI API key for authentication.
   * @param model - Embedding model name (default 'text-embedding-3-small').
   */
  constructor(apiKey: string, model = 'text-embedding-3-small') {
    this.apiKey = apiKey;
    this.model = model;
  }

  /**
   * Embeds a single text string.
   * @param text - The text to embed.
   * @returns A promise resolving to the embedding vector.
   * @throws If the OpenAI API call fails.
   */
  async embed(text: string): Promise<number[]> {
    const results = await this.embedBatch([text]);
    return results[0];
  }

  /**
   * Embeds multiple text strings in one API request.
   * @param texts - Array of texts to embed.
   * @returns A promise resolving to an array of embedding vectors, one per input.
   * @throws If the OpenAI API call fails.
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: this.model, input: texts }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI embedding API error: ${res.status} ${res.statusText}`);
    }

    const json: OpenAIEmbeddingResponse = await res.json();
    return json.data
      .sort((a, b) => a.index - b.index)
      .map((d) => d.embedding);
  }
}
