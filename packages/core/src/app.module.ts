import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma.module';
import { HealthModule } from './health/health.module';
import { TenantModule } from './multi-tenant/tenant.module';
import { ObjectsModule } from './objects/objects.module';
import { PluginModule } from './plugins/plugin.module';
import { EventsModule } from './events/events.module';
import { MembersModule } from './members/members.module';
import { DecisionsModule } from './decisions/decisions.module';
import { AiModule } from './ai/ai.module';
import { AgentsModule } from './agents/agents.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env'],
      validationSchema: null, // TODO: add Joi validation
    }),
    AuthModule,
    PrismaModule,
    HealthModule,
    TenantModule,
    ObjectsModule,
    PluginModule,
    EventsModule,
    MembersModule,
    DecisionsModule,
    AgentsModule,
    AiModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
