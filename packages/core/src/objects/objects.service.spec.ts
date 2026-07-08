import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ObjectsService } from './objects.service';
import { PrismaService } from '../common/prisma.service';
import { TenantContext } from '../multi-tenant/tenant-context';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));

describe('ObjectsService', () => {
  let service: ObjectsService;
  let prisma: Record<string, any>;

  const mockTenantKey = 'test_tenant';
  const mockObjectType = { id: 'type-1', name: 'member', attributes: [] };
  const mockBusinessObject = {
    id: 'obj-1',
    typeId: 'type-1',
    tenantId: mockTenantKey,
    attributes: { name: 'Test' },
    createdAt: new Date(),
    type: mockObjectType,
    events: [],
    decisions: [],
  };

  beforeEach(async () => {
    prisma = {
      objectType: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
      },
      businessObject: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
    };

    const mockTenantContext = {
      currentKey: mockTenantKey,
      current: { id: 'tenant-1', key: mockTenantKey, schema: 'pk' },
      resolve: jest.fn().mockReturnValue({ id: 'tenant-1', key: mockTenantKey, schema: 'pk' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ObjectsService,
        { provide: PrismaService, useValue: prisma },
        { provide: TenantContext, useValue: mockTenantContext },
      ],
    }).compile();

    service = module.get<ObjectsService>(ObjectsService);
  });

  describe('createObject', () => {
    it('should create an object when type exists', async () => {
      prisma.objectType.findUnique.mockResolvedValue(mockObjectType);
      prisma.businessObject.create.mockResolvedValue(mockBusinessObject);

      const result = await service.createObject('member', { name: 'Test' });
      expect(result).toEqual(mockBusinessObject);
      expect(prisma.businessObject.create).toHaveBeenCalledWith({
        data: { typeId: 'type-1', attributes: { name: 'Test' }, tenantId: mockTenantKey },
      });
    });

    it('should throw NotFoundException when type does not exist', async () => {
      prisma.objectType.findUnique.mockResolvedValue(null);
      await expect(service.createObject('unknown', {}))
        .rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException for non-existent type name', async () => {
      prisma.objectType.findUnique.mockResolvedValue(null);
      await expect(service.createObject('nonexistent', {}))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('listObjects', () => {
    it('should list all objects when no type filter', async () => {
      prisma.businessObject.findMany.mockResolvedValue([mockBusinessObject]);
      const result = await service.listObjects();
      expect(result).toEqual([mockBusinessObject]);
      expect(prisma.businessObject.findMany).toHaveBeenCalledWith({
        where: { tenantId: mockTenantKey },
        include: { type: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should filter by type name when provided', async () => {
      prisma.businessObject.findMany.mockResolvedValue([mockBusinessObject]);
      const result = await service.listObjects('member');
      expect(result).toEqual([mockBusinessObject]);
      expect(prisma.businessObject.findMany).toHaveBeenCalledWith({
        where: { tenantId: mockTenantKey, type: { name: 'member' } },
        include: { type: true },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('getObject', () => {
    it('should return an object when found', async () => {
      prisma.businessObject.findFirst.mockResolvedValue(mockBusinessObject);
      const result = await service.getObject('obj-1');
      expect(result).toEqual(mockBusinessObject);
    });

    it('should throw NotFoundException when not found', async () => {
      prisma.businessObject.findFirst.mockResolvedValue(null);
      await expect(service.getObject('unknown'))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('updateObject', () => {
    it('should update and return object when it exists', async () => {
      prisma.businessObject.findFirst.mockResolvedValue(mockBusinessObject);
      prisma.businessObject.update.mockResolvedValue({ ...mockBusinessObject, attributes: { name: 'Updated' } });

      const result = await service.updateObject('obj-1', { name: 'Updated' });
      expect(result.attributes).toEqual({ name: 'Updated' });
    });

    it('should throw NotFoundException when object not found', async () => {
      prisma.businessObject.findFirst.mockResolvedValue(null);
      await expect(service.updateObject('unknown', {}))
        .rejects.toThrow(NotFoundException);
    });
  });
});
