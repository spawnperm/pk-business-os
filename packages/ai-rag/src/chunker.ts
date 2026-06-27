export interface Chunk {
  index: number;
  content: string;
}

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
