import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async record(objectId: string, action: string, actor: string, summary?: string, metadata?: any, tenantId?: string) {
    return this.prisma.event.create({
      data: { objectId, action, actor, summary, metadata, ...(tenantId ? { tenantId } : {}) },
    });
  }

  async listByObject(objectId: string) {
    return this.prisma.event.findMany({
      where: { objectId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listAll(limit = 50) {
    return this.prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { object: true },
    });
  }
}
