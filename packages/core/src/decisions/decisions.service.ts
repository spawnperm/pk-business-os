import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { TenantContext } from '../multi-tenant/tenant-context';
import { CreateDecisionDto } from '../common/dto/create-decision.dto';

@Injectable()
export class DecisionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantContext,
  ) {}

  private get tenantKey(): string {
    return this.tenant.currentKey;
  }

  async create(objectId: string, dto: CreateDecisionDto, proposedBy: string, proposedByAgent?: string) {
    const obj = await this.prisma.businessObject.findFirst({
      where: { id: objectId, tenantId: this.tenantKey },
    });
    if (!obj) throw new NotFoundException(`Object ${objectId} not found`);

    const oldValue = (obj.attributes as Record<string, unknown>)[dto.field] ?? null;

    return this.prisma.$transaction(async (tx: any) => {
      const decision = await tx.decision.create({
        data: {
          objectId,
          field: dto.field,
          oldValue,
          newValue: dto.newValue,
          reason: dto.reason,
          rationale: dto.rationale,
          ruleId: dto.ruleId,
          proposedBy,
          proposedByAgent,
          status: 'pending',
        },
      });

      await tx.event.create({
        data: {
          action: 'decision.created',
          objectId,
          actor: proposedBy,
          summary: `Decision: ${dto.field} → ${JSON.stringify(dto.newValue)} (${dto.reason})`,
          tenantId: this.tenantKey,
        },
      });

      return decision;
    });
  }

  async findByObject(objectId: string) {
    return this.prisma.decision.findMany({
      where: { objectId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByStatus(status: string) {
    return this.prisma.decision.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
  }

  async approve(id: string, approvedBy: string) {
    return this.prisma.$transaction(async (tx: any) => {
      const decision = await tx.decision.update({
        where: { id },
        data: { status: 'approved', approvedBy },
      });

      await tx.event.create({
        data: {
          action: 'decision.approved',
          objectId: decision.objectId,
          actor: approvedBy,
          summary: `Approved decision: ${decision.field} = ${JSON.stringify(decision.newValue)}`,
          tenantId: this.tenantKey,
        },
      });

      return decision;
    });
  }

  async reject(id: string, approvedBy: string, reason?: string) {
    return this.prisma.$transaction(async (tx: any) => {
      const decision = await tx.decision.update({
        where: { id },
        data: { status: 'rejected', approvedBy },
      });

      await tx.event.create({
        data: {
          action: 'decision.rejected',
          objectId: decision.objectId,
          actor: approvedBy,
          summary: `Rejected decision: ${decision.field} — ${reason || 'no reason given'}`,
          tenantId: this.tenantKey,
        },
      });

      return decision;
    });
  }
}
