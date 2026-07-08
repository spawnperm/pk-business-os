import { AiGateway } from 'ai-core';
import { WikiStorage } from './wiki.engine';

/** Checks wiki integrity: orphan pages and contradictions across pages. */
export class WikiLinter {
  /** @param gateway - AI gateway used for contradiction detection. */
  constructor(private gateway: AiGateway, private storage: WikiStorage) {}

  /** Lint the wiki: returns a list of issues (orphan pages, contradictions). */
  async lint(): Promise<string[]> {
    const issues: string[] = [];
    const pages = await this.storage.listPages();
    const index = await this.storage.readIndex();

    for (const page of pages) {
      if (!index?.includes(page)) {
        issues.push(`Orphan page: ${page} (not in index)`);
      }
    }

    if (pages.length >= 2) {
      const contents = await Promise.all(pages.slice(0, 5).map(p => this.storage.readPage(p)));
      const contradictions = await this.gateway.complete({
        model: 'gpt-4',
        messages: [
          { role: 'system', content: 'Check these wiki pages for contradictions. List ONLY contradictions, one per line, or "NONE".' },
          { role: 'user', content: contents.filter(Boolean).join('\n---\n') },
        ],
      });
      if (contradictions !== 'NONE') {
        issues.push(...contradictions.split('\n').filter(Boolean));
      }
    }
    return issues;
  }
}
