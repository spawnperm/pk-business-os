import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { DecisionsModule } from '../decisions/decisions.module';
import { AgentsModule } from '../agents/agents.module';

@Module({
  imports: [DecisionsModule, AgentsModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
