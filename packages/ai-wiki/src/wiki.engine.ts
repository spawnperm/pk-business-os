import { AiGateway } from 'ai-core';

export interface WikiStorage {
  readRaw(path: string): Promise<string | null>;
  writeRaw(path: string, content: string): Promise<void>;
  listRaw(): Promise<string[]>;
  readPage(name: string): Promise<string | null>;
  writePage(name: string, content: string): Promise<void>;
  listPages(): Promise<string[]>;
  readIndex(): Promise<string | null>;
  writeIndex(content: string): Promise<void>;
  appendLog(entry: string): Promise<void>;
}

export class WikiEngine {
  constructor(private gateway: AiGateway, private storage: WikiStorage) {}

  async ingest(sourcePath: string, rawContent: string): Promise<void> {
    await this.storage.writeRaw(sourcePath, rawContent);

    const summary = await this.gateway.complete({
      model: 'gpt-4',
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

  async query(question: string): Promise<string> {
    const pages = await this.storage.listPages();
    const pageContents: string[] = [];
    for (const page of pages.slice(0, 5)) {
      const content = await this.storage.readPage(page);
      if (content) pageContents.push(`## ${page}\n${content}`);
    }

    const answer = await this.gateway.complete({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'Answer based on the wiki pages below. Cite sources.' },
        { role: 'user', content: `Wiki pages:\n${pageContents.join('\n\n')}\n\nQuestion: ${question}` },
      ],
    });
    return answer;
  }
}
