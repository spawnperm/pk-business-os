import { Module, NestModule, MiddlewareConsumer, Global } from '@nestjs/common';
import { TenantContext } from './tenant-context';
import { TenantService } from './tenant.service';
import { TenantMiddleware } from './tenant.middleware';
import { TenantAdminController } from './tenant-admin.controller';

@Global()
@Module({
  controllers: [TenantAdminController],
  providers: [TenantContext, TenantService],
  exports: [TenantContext, TenantService],
})
export class TenantModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
