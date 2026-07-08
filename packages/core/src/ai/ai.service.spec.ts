import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';
import { PrismaService } from '../common/prisma.service';
import { EncryptionService } from '../common/encryption/encryption.service';
import { TenantContext } from '../multi-tenant/tenant-context';
import { DecisionsService } from '../decisions/decisions.service';
import { AgentsService } from '../agents/agents.service';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));

jest.mock('ai-core', () => ({
  AiGateway: jest.fn().mockImplementation(() => ({
    configure: jest.fn(),
    complete: jest.fn(),
    stream: jest.fn(),
  })),
}));

jest.mock('ai-rag', () => ({
  RagEngine: jest.fn().mockImplementation(() => ({ answer: jest.fn() })),
  DocumentStore: jest.fn(),
}));

jest.mock('ai-wiki', () => ({
  WikiEngine: jest.fn().mockImplementation(() => ({
    query: jest.fn(),
    ingest: jest.fn(),
  })),
  WikiLinter: jest.fn().mockImplementation(() => ({ lint: jest.fn() })),
  WikiStorage: jest.fn(),
}));

jest.mock('ai-agents', () => ({
  AgentRuntime: jest.fn().mockImplementation(() => ({ run: jest.fn() })),
  AgentTool: jest.fn(),
  AutonomyLevel: {},
}));

jest.mock('../decisions/decisions.service', () => ({
  DecisionsService: jest.fn().mockImplementation(() => ({
    create: jest.fn(),
  })),
}));

jest.mock('../agents/agents.service', () => ({
  AgentsService: jest.fn().mockImplementation(() => ({
    getPredefined: jest.fn(),
  })),
}));

describe('AiService', () => {
  it('should be constructed', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: PrismaService, useValue: { aiProvider: { findMany: jest.fn() } } },
        { provide: TenantContext, useValue: { currentKey: 'test' } },
        { provide: EncryptionService, useValue: { encrypt: (s: string) => s, decrypt: (s: string) => s } },
        { provide: DecisionsService, useValue: { create: jest.fn() } },
        { provide: AgentsService, useValue: { getPredefined: jest.fn() } },
      ],
    }).compile();

    const service = module.get<AiService>(AiService);
    expect(service).toBeDefined();
  });
});
