import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { PrismaService } from '../common/prisma.service';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
    $queryRaw = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));

describe('HealthController', () => {
  let controller: HealthController;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: { $queryRaw: jest.fn() } },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('check', () => {
    it('should return ok when database is connected', async () => {
      (prisma.$queryRaw as jest.Mock).mockResolvedValue([{ '1': 1 }]);
      const result = await controller.check();
      expect(result).toEqual({ status: 'ok', database: 'connected' });
    });

    it('should return error when database query fails', async () => {
      (prisma.$queryRaw as jest.Mock).mockRejectedValue(new Error('timeout'));
      const result = await controller.check();
      expect(result).toEqual({ status: 'error', database: 'disconnected' });
    });
  });
});
