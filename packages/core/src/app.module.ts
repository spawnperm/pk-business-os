import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma.module';
import { HealthModule } from './health/health.module';
import { TenantModule } from './multi-tenant/tenant.module';
import { ObjectsModule } from './objects/objects.module';
import { PluginModule } from './plugins/plugin.module';

@Module({ imports: [PrismaModule, HealthModule, TenantModule, ObjectsModule, PluginModule] })
export class AppModule {}
