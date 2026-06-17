import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { PluginRegistryService } from './plugin-registry.service';
import { PluginResolverService } from './plugin-resolver.service';

@Injectable()
export class PluginLoaderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: PluginRegistryService,
    private readonly resolver: PluginResolverService,
  ) {}

  async registerPlugins() {
    const manifests = this.registry.getAllManifests();
    const results: any[] = [];
    for (const manifest of manifests) {
      const existing = await this.prisma.pluginDefinition.findUnique({
        where: { name: manifest.name },
      });
      if (!existing) {
        const created = await this.prisma.pluginDefinition.create({
          data: {
            name: manifest.name,
            version: manifest.version,
            path: `packages/plugins/${manifest.name}`,
            description: manifest.description || '',
            dependencies: manifest.dependencies,
            hooks: manifest.hooks,
            objectTypes: manifest.objectTypes,
            rules: manifest.rules,
          },
        });
        results.push(created);
      }
    }
    return results;
  }

  async activateForTenant(tenantKey: string, pluginNames: string[]) {
    const tenant = await this.prisma.tenant.findUnique({ where: { key: tenantKey } });
    if (!tenant) throw new Error(`Tenant ${tenantKey} not found`);

    const order = this.resolver.resolve(pluginNames);
    const results: any[] = [];

    for (const pluginName of order) {
      const plugin = await this.prisma.pluginDefinition.findUnique({
        where: { name: pluginName },
      });
      if (!plugin) throw new Error(`Plugin ${pluginName} not registered. Run register first.`);

      const existing = await this.prisma.tenantPlugin.findUnique({
        where: { tenantId_pluginId: { tenantId: tenant.id, pluginId: plugin.id } },
      });

      if (!existing) {
        const tp = await this.prisma.tenantPlugin.create({
          data: {
            tenantId: tenant.id,
            pluginId: plugin.id,
            active: true,
            activatedAt: new Date(),
          },
        });
        results.push(tp);
      }
    }

    return results;
  }
}
