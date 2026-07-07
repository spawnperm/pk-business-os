import { Test, TestingModule } from '@nestjs/testing';
import { AgentsService } from './agents.service';
import { PrismaService } from '../common/prisma.service';
import { TenantContext } from '../multi-tenant/tenant-context';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));

describe('AgentsService', () => {
  let service: AgentsService;
  let prisma: any;

  const mockAgent = {
    id: 'agent-1',
    tenantKey: 'lit_house',
    role: 'sales_followup',
    type: 'vertical',
    autonomyLevel: 2,
    tools: ['wiki', 'crm-read', 'email-draft'],
    instructions: 'You are a sales followup agent.',
    config: {},
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      aiAgent: {
        findMany: jest.fn().mockResolvedValue([mockAgent]),
        findFirst: jest.fn().mockResolvedValue(mockAgent),
        create: jest.fn().mockResolvedValue(mockAgent),
        update: jest.fn().mockResolvedValue({ ...mockAgent, autonomyLevel: 3 }),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AgentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: TenantContext, useValue: { currentKey: 'lit_house' } },
      ],
    }).compile();

    service = module.get<AgentsService>(AgentsService);
  });

  it('should list agents', async () => {
    const result = await service.list();
    expect(result).toEqual([mockAgent]);
    expect(prisma.aiAgent.findMany).toHaveBeenCalledWith({
      where: { tenantKey: 'lit_house' },
      orderBy: { role: 'asc' },
    });
  });

  it('should find active agent by role', async () => {
    const result = await service.findActiveByRole('sales_followup');
    expect(result).toEqual(mockAgent);
    expect(prisma.aiAgent.findFirst).toHaveBeenCalledWith({
      where: { tenantKey: 'lit_house', role: 'sales_followup', isActive: true },
    });
  });

  it('should get a predefined agent config by role', () => {
    const config = service.getPredefined('sales_followup');
    expect(config).toBeDefined();
    expect(config!.type).toBe('vertical');
    expect(config!.tools).toContain('wiki');
  });

  it('should list predefined agents', () => {
    const agents = service.listPredefined();
    const roles = agents.map(a => a.role);
    expect(roles).toContain('sales_followup');
    expect(roles).toContain('lead_qualifier');
    expect(roles).toContain('support_triage');
  });

  it('should create an agent', async () => {
    const result = await service.create({
      role: 'custom_agent',
      type: 'vertical',
      autonomyLevel: 1,
      tools: ['wiki'],
      instructions: 'Custom instructions',
    });
    expect(result).toEqual(mockAgent);
    expect(prisma.aiAgent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        tenantKey: 'lit_house',
        role: 'custom_agent',
        autonomyLevel: 1,
      }),
    });
  });

  it('should update autonomy level with tenant check', async () => {
    const result = await service.updateAutonomy('agent-1', 3);
    expect(prisma.aiAgent.findFirst).toHaveBeenCalledWith({
      where: { id: 'agent-1', tenantKey: 'lit_house' },
    });
    expect(prisma.aiAgent.update).toHaveBeenCalledWith({
      where: { id: 'agent-1' },
      data: { autonomyLevel: 3 },
    });
    expect(result.autonomyLevel).toBe(3);
  });

  it('should throw when updating autonomy for agent in different tenant', async () => {
    prisma.aiAgent.findFirst.mockResolvedValue(null);
    await expect(service.updateAutonomy('agent-1', 3)).rejects.toThrow('not found for tenant');
  });

  it('should return undefined for unknown predefined role', () => {
    expect(service.getPredefined('nonexistent')).toBeUndefined();
  });
});
