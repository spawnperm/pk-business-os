import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma.module';
import { HealthModule } from './health/health.module';
import { TenantModule } from './multi-tenant/tenant.module';
import { ObjectsModule } from './objects/objects.module';
import { PluginModule } from './plugins/plugin.module';
import { EventsModule } from './events/events.module';
import { MembersModule } from './members/members.module';
import { AiModule } from './ai/ai.module';

@Module({ imports: [PrismaModule, HealthModule, TenantModule, ObjectsModule, PluginModule, EventsModule, MembersModule, AiModule] })
export class AppModule {}
