import { Module } from '@nestjs/common';
import { PluginRegistryService } from './plugin-registry.service';
import { PluginResolverService } from './plugin-resolver.service';
import { PluginLoaderService } from './plugin-loader.service';
import { PluginHookService } from './plugin-hooks.service';
import { PluginAdminController } from './plugin-admin.controller';

@Module({
  controllers: [PluginAdminController],
  providers: [
    PluginRegistryService,
    PluginResolverService,
    PluginLoaderService,
    PluginHookService,
  ],
  exports: [PluginHookService],
})
export class PluginModule {}
