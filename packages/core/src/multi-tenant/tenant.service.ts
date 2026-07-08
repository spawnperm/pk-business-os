import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class TenantService implements OnModuleInit {
  private cache = new Map<string, { id: string; schema: string }>();

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.refreshCache();
  }

  async refreshCache() {
    try {
      const tenants = await this.prisma.tenant.findMany();
      for (const t of tenants) {
        this.cache.set(t.key, { id: t.id, schema: t.schema });
        if (t.domain) this.cache.set(t.domain, { id: t.id, schema: t.schema });
      }
    } catch {
      // DB may not be ready yet
    }
  }

  resolve(tenantKey?: string): { id: string; key: string; schema: string } {
    const key = tenantKey || 'lit_house';
    const entry = this.cache.get(key);
    if (!entry) return { id: '', key, schema: 'pk' };
    return { ...entry, key };
  }

  getSchema(tenantKey?: string): string {
    return this.resolve(tenantKey).schema;
  }
}
