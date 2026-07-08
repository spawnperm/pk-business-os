import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { ObjectsService } from '../objects/objects.service';
import { EventsService } from '../events/events.service';
import { CreateMemberDto, UpgradeTierDto } from '../common/dto/create-member.dto';
import { Public } from '../auth/public.decorator';

@Controller('members')
export class MembersController {
  constructor(
    private readonly objects: ObjectsService,
    private readonly events: EventsService,
  ) {}

  @Public()
  @Post()
  async join(@Body() dto: CreateMemberDto) {
    const member = await this.objects.createObject('member', {
      name: dto.name,
      email: dto.email || '',
      phone: dto.attributes?.phone || '',
      tier: 'friend',
      status: 'active',
    });
    await this.events.record(member.id, 'member.joined', 'api:members', `New member: ${dto.name}`);
    return member;
  }

  @Public()
  @Get()
  async list() {
    return this.objects.listObjects('member');
  }

  @Public()
  @Get(':id')
  async get(@Param('id') id: string) {
    return this.objects.getObject(id);
  }

  @Patch(':id/tier')
  async upgradeTier(@Param('id') id: string, @Body() dto: UpgradeTierDto) {
    const member = await this.objects.getObject(id);
    const oldTier = (member.attributes as any).tier;
    await this.objects.updateObject(id, { ...(member.attributes as any), tier: dto.tier });
    await this.events.record(id, 'member.tier_upgraded', 'api:members', `${oldTier} → ${dto.tier}`);
    return member;
  }
}
