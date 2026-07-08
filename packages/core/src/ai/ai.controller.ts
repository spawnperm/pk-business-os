import { Controller, Post, Get, Body, Sse, MessageEvent } from '@nestjs/common';
import { AiService } from './ai.service';
import { Observable } from 'rxjs';
import { ChatDto, RagAskDto, WikiIngestDto, AgentRunDto } from '../common/dto/ai.dto';
import { Public } from '../auth/public.decorator';

@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Public()
  @Post('chat')
  async chat(@Body() dto: ChatDto) {
    const response = await this.ai.chat(dto.messages);
    return { response };
  }

  @Public()
  @Post('chat/stream')
  @Sse()
  chatStream(@Body() dto: ChatDto): Observable<MessageEvent> {
    return new Observable(sub => {
      this.ai.chat(dto.messages, (chunk) => {
        sub.next({ data: chunk } as MessageEvent);
      }).then(full => {
        sub.next({ data: '[DONE]' } as MessageEvent);
        sub.complete();
      }).catch(err => sub.error(err));
    });
  }

  @Public()
  @Post('rag/ask')
  async ragAsk(@Body() dto: RagAskDto) {
    const answer = await this.ai.ragAnswer(dto.question);
    return { answer };
  }

  @Public()
  @Get('wiki/pages')
  async listWikiPages() {
    const pages = await this.ai.listWikiPages();
    return pages;
  }

  @Public()
  @Post('wiki/ingest')
  async wikiIngest(@Body() dto: WikiIngestDto) {
    await this.ai.wikiIngest(dto.sourcePath, dto.content);
    return { ok: true };
  }

  @Public()
  @Post('wiki/lint')
  async wikiLint() {
    const issues = await this.ai.wikiLint();
    return { issues };
  }

  @Public()
  @Post('agents/run')
  async agentRun(@Body() dto: { goal: string; role?: string; autonomyLevel?: number; context?: string }) {
    const result = await this.ai.agentRun(dto.goal, dto.role, dto.autonomyLevel, dto.context);
    return { result };
  }
}
