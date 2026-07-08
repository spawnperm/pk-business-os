/** Represents a single piece of text produced by splitting a larger document. */
export interface Chunk {
  index: number;
  content: string;
}

/**
 * Breaks a text string into overlapping chunks of the given size.
 * @param text - The source text to split.
 * @param chunkSize - Maximum number of characters per chunk (default 512).
 * @param overlap - Number of shared characters between consecutive chunks (default 128).
 * @returns An ordered array of chunks covering the full text.
 */
export function chunkText(text: string, chunkSize = 512, overlap = 128): Chunk[] {
  const chunks: Chunk[] = [];
  const step = chunkSize - overlap;
  let index = 0;

  while (index * step < text.length) {
    const start = index * step;
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({ index, content: text.slice(start, end) });
    if (end >= text.length) break;
    index++;
  }

  return chunks;
}
