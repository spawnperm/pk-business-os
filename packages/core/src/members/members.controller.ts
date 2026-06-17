import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { ObjectsService } from '../objects/objects.service';
import { EventsService } from '../events/events.service';

@Controller('members')
export class MembersController {
  constructor(
    private readonly objects: ObjectsService,
    private readonly events: EventsService,
  ) {}

  @Post()
  async join(@Body() dto: { name: string; email: string; phone?: string }) {
    const member = await this.objects.createObject('member', {
      name: dto.name,
      email: dto.email,
      phone: dto.phone || '',
      tier: 'friend',
      status: 'active',
    });
    await this.events.record(member.id, 'member.joined', 'api:members', `New member: ${dto.name}`);
    return member;
  }

  @Get()
  async list() {
    return this.objects.listObjects('member');
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.objects.getObject(id);
  }

  @Patch(':id/tier')
  async upgradeTier(@Param('id') id: string, @Body() dto: { tier: string }) {
    const member = await this.objects.getObject(id);
    const oldTier = (member.attributes as any).tier;
    await this.objects.updateObject(id, { ...(member.attributes as any), tier: dto.tier });
    await this.events.record(id, 'member.tier_upgraded', 'api:members', `${oldTier} → ${dto.tier}`);
    return member;
  }
}
