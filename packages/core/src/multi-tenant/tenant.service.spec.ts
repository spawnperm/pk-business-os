import { Test, TestingModule } from '@nestjs/testing';
import { TenantService } from './tenant.service';
import { PrismaService } from '../common/prisma.service';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));

describe('TenantService', () => {
  let service: TenantService;
  let prisma: Record<string, any>;

  beforeEach(async () => {
    prisma = { tenant: { findMany: jest.fn() } };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TenantService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<TenantService>(TenantService);
  });

  describe('resolve', () => {
    it('should return tenant info for a valid key', () => {
      (service as any).cache.set('valid_tenant', { id: 't-1', schema: 'tenant_schema' });

      const result = service.resolve('valid_tenant');

      expect(result).toEqual({ id: 't-1', key: 'valid_tenant', schema: 'tenant_schema' });
    });

    it('should return default for an invalid key', () => {
      const result = service.resolve('nonexistent');

      expect(result).toEqual({ id: '', key: 'nonexistent', schema: 'pk' });
    });

    it('should use lit_house as default key when none provided', () => {
      const result = service.resolve();

      expect(result).toEqual({ id: '', key: 'lit_house', schema: 'pk' });
    });
  });

  describe('refreshCache', () => {
    it('should populate cache from database', async () => {
      const tenants = [
        { id: 't-1', key: 'tenant_a', schema: 'schema_a', domain: 'example.com' },
        { id: 't-2', key: 'tenant_b', schema: 'schema_b', domain: null },
      ];
      prisma.tenant.findMany.mockResolvedValue(tenants);

      await service.refreshCache();

      expect(prisma.tenant.findMany).toHaveBeenCalled();
      expect(service.resolve('tenant_a')).toEqual({ id: 't-1', key: 'tenant_a', schema: 'schema_a' });
      expect(service.resolve('example.com')).toEqual({ id: 't-1', key: 'example.com', schema: 'schema_a' });
      expect(service.resolve('tenant_b')).toEqual({ id: 't-2', key: 'tenant_b', schema: 'schema_b' });
    });

    it('should not throw when database query fails', async () => {
      prisma.tenant.findMany.mockRejectedValue(new Error('DB not ready'));

      await expect(service.refreshCache()).resolves.not.toThrow();
    });
  });
});
