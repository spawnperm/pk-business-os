import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma.module';
import { HealthModule } from './health/health.module';
import { TenantModule } from './multi-tenant/tenant.module';
import { ObjectsModule } from './objects/objects.module';

@Module({ imports: [PrismaModule, HealthModule, TenantModule, ObjectsModule] })
export class AppModule {}
