import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { TenantContext } from '../multi-tenant/tenant-context';

@Injectable()
export class ObjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantContext,
  ) {}

  private get tenantKey(): string {
    return this.tenant.currentKey;
  }

  async createType(name: string, attributes: unknown[]) {
    return this.prisma.objectType.create({
      data: { name, attributes },
    });
  }

  async listTypes() {
    return this.prisma.objectType.findMany({ orderBy: { name: 'asc' } });
  }

  async createObject(typeName: string, attributes: unknown) {
    const type = await this.prisma.objectType.findUnique({ where: { name: typeName } });
    if (!type) throw new NotFoundException(`ObjectType ${typeName} not found`);
    const obj = await this.prisma.businessObject.create({
      data: { typeId: type.id, attributes, tenantId: this.tenantKey },
    });
    return obj;
  }

  async listObjects(typeName?: string) {
    const where: Record<string, unknown> = { tenantId: this.tenantKey };
    if (typeName) where['type'] = { name: typeName };
    return this.prisma.businessObject.findMany({
      where,
      include: { type: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getObject(id: string) {
    const obj = await this.prisma.businessObject.findFirst({
      where: { id, tenantId: this.tenantKey },
      include: { type: true, events: true, decisions: true },
    });
    if (!obj) throw new NotFoundException(`Object ${id} not found`);
    return obj;
  }

  async updateObject(id: string, attributes: unknown) {
    const existing = await this.getObject(id);
    return this.prisma.businessObject.update({
      where: { id: existing.id },
      data: { attributes },
    });
  }
}
