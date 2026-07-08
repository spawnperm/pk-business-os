import { AiGateway } from 'ai-core';

/** Persistence layer for wiki raw sources, compiled pages, index, and log. */
export interface WikiStorage {
  /** Read a raw source document by path, or null if not found. */
  readRaw(path: string): Promise<string | null>;
  /** Write or overwrite a raw source document. */
  writeRaw(path: string, content: string): Promise<void>;
  /** List all stored raw source paths. */
  listRaw(): Promise<string[]>;
  /** Read a compiled wiki page by name, or null if not found. */
  readPage(name: string): Promise<string | null>;
  /** Write or overwrite a compiled wiki page. */
  writePage(name: string, content: string): Promise<void>;
  /** List all stored wiki page names. */
  listPages(): Promise<string[]>;
  /** Read the wiki index markdown, or null if none exists. */
  readIndex(): Promise<string | null>;
  /** Write the wiki index markdown. */
  writeIndex(content: string): Promise<void>;
  /** Append a single line to the changelog. */
  appendLog(entry: string): Promise<void>;
}

/** Ingests raw sources into the wiki and answers questions by consulting compiled pages. */
export class WikiEngine {
  /** @param gateway - AI completion service used to summarise sources and answer questions. */
  constructor(private gateway: AiGateway, private storage: WikiStorage) {}

  /** Ingest a raw source: store it, generate a summary wiki page, update the index, and append a log entry. */
  async ingest(sourcePath: string, rawContent: string): Promise<void> {
    await this.storage.writeRaw(sourcePath, rawContent);

    const summary = await this.gateway.complete({
      messages: [
        { role: 'system', content: 'You are a wiki writer. Summarize the following source as a markdown wiki page with YAML frontmatter (tags, date). Output ONLY the markdown.' },
        { role: 'user', content: rawContent.slice(0, 4000) },
      ],
    });
    const pageName = sourcePath.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    await this.storage.writePage(`${pageName}.md`, summary);

    const existingIndex = await this.storage.readIndex();
    const today = new Date().toISOString().slice(0, 10);
    const indexEntry = `| [${pageName}](../pages/${pageName}.md) | ${today} | Summary of ${sourcePath} |\n`;
    const newIndex = (existingIndex || '# Wiki Index\n\n| Page | Date | Description |\n|---|---|---|\n') + indexEntry;
    await this.storage.writeIndex(newIndex);

    await this.storage.appendLog(`## [${today}] ingest | ${sourcePath}`);
  }

  /** Answer a question by reading up to 5 wiki pages and passing them as context to the AI gateway. */
  async query(question: string): Promise<string> {
    const pages = await this.storage.listPages();
    const pageContents: string[] = [];
    for (const page of pages.slice(0, 5)) {
      const content = await this.storage.readPage(page);
      if (content) pageContents.push(`## ${page}\n${content}`);
    }

    const answer = await this.gateway.complete({
      messages: [
        { role: 'system', content: 'Answer based on the wiki pages below. Cite sources.' },
        { role: 'user', content: `Wiki pages:\n${pageContents.join('\n\n')}\n\nQuestion: ${question}` },
      ],
    });
    return answer;
  }
}
