import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { DecisionsService } from './decisions.service';
import { CreateDecisionDto, ApproveDecisionDto } from '../common/dto/create-decision.dto';
import { Public } from '../auth/public.decorator';

@Controller()
export class DecisionsController {
  constructor(private readonly service: DecisionsService) {}

  @Public()
  @Post('objects/:objectId/decisions')
  create(@Param('objectId') objectId: string, @Body() dto: CreateDecisionDto) {
    return this.service.create(objectId, dto, 'admin');
  }

  @Public()
  @Get('objects/:objectId/decisions')
  findByObject(@Param('objectId') objectId: string) {
    return this.service.findByObject(objectId);
  }

  @Public()
  @Get('decisions')
  findByStatus(@Query('status') status?: string) {
    if (status) return this.service.findByStatus(status);
    return this.service.findByStatus('pending');
  }

  @Public()
  @Patch('decisions/:id/approve')
  approve(@Param('id') id: string, @Body() dto: ApproveDecisionDto) {
    return this.service.approve(id, dto.approvedBy);
  }

  @Public()
  @Patch('decisions/:id/reject')
  reject(@Param('id') id: string, @Body() dto: ApproveDecisionDto) {
    return this.service.reject(id, dto.approvedBy, dto.reason);
  }
}
