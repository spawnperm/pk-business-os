import { Test, TestingModule } from '@nestjs/testing';
import { DecisionsService } from './decisions.service';
import { PrismaService } from '../common/prisma.service';
import { TenantContext } from '../multi-tenant/tenant-context';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));

describe('DecisionsService', () => {
  let service: DecisionsService;
  let prisma: any;
  let mockTx: any;

  const mockDecision = {
    id: 'dec-1',
    objectId: 'obj-1',
    field: 'price',
    oldValue: null,
    newValue: 100,
    reason: 'initial pricing',
    rationale: 'market rate',
    ruleId: 'rule-1',
    proposedBy: 'admin',
    proposedByAgent: null,
    approvedBy: null,
    status: 'pending',
    validUntil: null,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    mockTx = {
      decision: {
        create: jest.fn().mockResolvedValue(mockDecision),
        findMany: jest.fn().mockResolvedValue([mockDecision]),
        update: jest.fn().mockResolvedValue({ ...mockDecision, status: 'approved', approvedBy: 'manager' }),
      },
      event: { create: jest.fn().mockResolvedValue({ id: 'evt-1' }) },
    };

    prisma = {
      $transaction: jest.fn((cb: any) => cb(mockTx)),
      decision: {
        create: jest.fn().mockResolvedValue(mockDecision),
        findMany: jest.fn().mockResolvedValue([mockDecision]),
        update: jest.fn().mockResolvedValue({ ...mockDecision, status: 'approved' }),
      },
      businessObject: {
        findFirst: jest.fn().mockResolvedValue({ id: 'obj-1', attributes: { price: null } }),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DecisionsService,
        { provide: PrismaService, useValue: prisma },
        { provide: TenantContext, useValue: { currentKey: 'lit_house' } },
      ],
    }).compile();

    service = module.get<DecisionsService>(DecisionsService);
  });

  it('should create a decision with event via transaction', async () => {
    const result = await service.create('obj-1', {
      field: 'price',
      newValue: 100,
      reason: 'initial pricing',
      rationale: 'market rate',
      ruleId: 'rule-1',
    }, 'admin');

    expect(mockTx.decision.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        objectId: 'obj-1',
        field: 'price',
        newValue: 100,
        reason: 'initial pricing',
        rationale: 'market rate',
        ruleId: 'rule-1',
        proposedBy: 'admin',
      }),
    });
    expect(mockTx.event.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: 'decision.created',
        objectId: 'obj-1',
        actor: 'admin',
        tenantId: 'lit_house',
      }),
    });
    expect(result).toEqual(mockDecision);
  });

  it('should throw NotFoundException for missing object', async () => {
    prisma.businessObject.findFirst.mockResolvedValue(null);
    await expect(service.create('nonexistent', {
      field: 'price', newValue: 100, reason: 'test',
    }, 'admin')).rejects.toThrow('Object nonexistent not found');
  });

  it('should find decisions by object', async () => {
    const result = await service.findByObject('obj-1');
    expect(prisma.decision.findMany).toHaveBeenCalledWith({
      where: { objectId: 'obj-1' },
      orderBy: { createdAt: 'desc' },
    });
    expect(result).toEqual([mockDecision]);
  });

  it('should find decisions by status', async () => {
    await service.findByStatus('pending');
    expect(prisma.decision.findMany).toHaveBeenCalledWith({
      where: { status: 'pending' },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('should approve a decision with event', async () => {
    const result = await service.approve('dec-1', 'manager');

    expect(mockTx.decision.update).toHaveBeenCalledWith({
      where: { id: 'dec-1' },
      data: { status: 'approved', approvedBy: 'manager' },
    });
    expect(mockTx.event.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: 'decision.approved',
        objectId: 'obj-1',
        actor: 'manager',
        tenantId: 'lit_house',
      }),
    });
    expect(result.status).toBe('approved');
    expect(result.approvedBy).toBe('manager');
  });

  it('should reject a decision with event', async () => {
    mockTx.decision.update.mockResolvedValue({ ...mockDecision, status: 'rejected' });

    const result = await service.reject('dec-1', 'manager', 'not needed');

    expect(mockTx.decision.update).toHaveBeenCalledWith({
      where: { id: 'dec-1' },
      data: { status: 'rejected', approvedBy: 'manager' },
    });
    expect(mockTx.event.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: 'decision.rejected',
        objectId: 'obj-1',
        actor: 'manager',
        summary: expect.stringContaining('not needed'),
        tenantId: 'lit_house',
      }),
    });
    expect(result.status).toBe('rejected');
  });
});
