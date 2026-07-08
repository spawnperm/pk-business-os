import { Injectable, OnModuleInit } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { PrismaService } from '../common/prisma.service';

export interface TenantInfo {
  id: string;
  key: string;
  schema: string;
}

@Injectable()
export class TenantContext implements OnModuleInit {
  private cache = new Map<string, TenantInfo>();
  private readonly storage = new AsyncLocalStorage<TenantInfo>();

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.refreshCache();
  }

  async refreshCache() {
    try {
      const tenants = await this.prisma.tenant.findMany();
      for (const t of tenants) {
        this.cache.set(t.key, { id: t.id, key: t.key, schema: t.schema });
        if (t.domain) this.cache.set(t.domain, { id: t.id, key: t.key, schema: t.schema });
      }
    } catch {
      // DB may not be ready yet
    }
  }

  resolve(tenantKey?: string): TenantInfo {
    const key = tenantKey || 'lit_house';
    const entry = this.cache.get(key);
    if (!entry) return { id: '', key, schema: 'pk' };
    return entry;
  }

  /** Run a callback within a tenant context */
  runWithTenant<T>(tenantKey: string, fn: () => Promise<T>): Promise<T> {
    const tenant = this.resolve(tenantKey);
    return this.storage.run(tenant, fn);
  }

  /** Get current tenant context (must be called within runWithTenant scope) */
  get current(): TenantInfo {
    const store = this.storage.getStore();
    if (store) return store;
    // Fallback for non-tenant-aware code
    return { id: '', key: 'lit_house', schema: 'pk' };
  }

  get currentKey(): string {
    return this.current.key;
  }
}
