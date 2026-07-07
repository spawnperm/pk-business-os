import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { Public } from '../auth/public.decorator';

@Controller('agents')
export class AgentsController {
  constructor(private readonly service: AgentsService) {}

  @Public()
  @Get()
  list() {
    return this.service.list();
  }

  @Public()
  @Get('predefined')
  listPredefined() {
    return this.service.listPredefined();
  }

  @Public()
  @Post()
  create(@Body() dto: {
    role: string;
    type: string;
    autonomyLevel: number;
    tools: string[];
    instructions?: string;
  }) {
    return this.service.create(dto);
  }

  @Public()
  @Patch(':id/autonomy')
  updateAutonomy(@Param('id') id: string, @Body() dto: { autonomyLevel: number }) {
    return this.service.updateAutonomy(id, dto.autonomyLevel);
  }
}
