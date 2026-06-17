import { Controller, Get, Post, Body } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { PluginRegistryService } from './plugin-registry.service';
import { PluginLoaderService } from './plugin-loader.service';

@Controller('admin/plugins')
export class PluginAdminController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: PluginRegistryService,
    private readonly loader: PluginLoaderService,
  ) {}

  @Get()
  async list() {
    return this.prisma.pluginDefinition.findMany();
  }

  @Post('register')
  async register() {
    const plugins = await this.loader.registerPlugins();
    return { status: 'ok', count: plugins.length };
  }

  @Post('activate')
  async activate(@Body() dto: { tenant: string; plugins: string[] }) {
    const result = await this.loader.activateForTenant(dto.tenant, dto.plugins);
    return { status: 'ok', tenant: dto.tenant, activated: result.length };
  }
}
