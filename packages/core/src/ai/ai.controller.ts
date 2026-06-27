import { Controller, Post, Get, Param, Body, Sse, MessageEvent } from '@nestjs/common';
import { AiService } from './ai.service';
import { Observable } from 'rxjs';

@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('chat')
  async chat(@Body() dto: { messages: { role: string; content: string }[] }) {
    const response = await this.ai.chat(dto.messages);
    return { response };
  }

  @Post('chat/stream')
  @Sse()
  chatStream(@Body() dto: { messages: { role: string; content: string }[] }): Observable<MessageEvent> {
    return new Observable(sub => {
      this.ai.chat(dto.messages, (chunk) => {
        sub.next({ data: chunk } as MessageEvent);
      }).then(full => {
        sub.next({ data: '[DONE]' } as MessageEvent);
        sub.complete();
      }).catch(err => sub.error(err));
    });
  }

  @Post('rag/ask')
  async ragAsk(@Body() dto: { question: string }) {
    const answer = await this.ai.ragAnswer(dto.question);
    return { answer };
  }

  @Get('wiki/pages')
  async listWikiPages() {
    const pages = await this.ai['wikiStorage'].listPages();
    return pages;
  }

  @Post('wiki/ingest')
  async wikiIngest(@Body() dto: { sourcePath: string; content: string }) {
    await this.ai.wikiIngest(dto.sourcePath, dto.content);
    return { ok: true };
  }

  @Post('wiki/lint')
  async wikiLint() {
    const issues = await this.ai.wikiLint();
    return { issues };
  }

  @Post('agents/run')
  async agentRun(@Body() dto: { goal: string }) {
    const result = await this.ai.agentRun(dto.goal);
    return { result };
  }
}
