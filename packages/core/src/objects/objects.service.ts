import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { PrismaService } from '../common/prisma.service';
import { TenantService } from '../multi-tenant/tenant.service';

@Injectable()
export class ObjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantService,
    @Inject(REQUEST) private readonly request: Request,
  ) {}

  private get tenantKey(): string {
    return (this.request as any)?.tenant?.key || 'lit_house';
  }

  async createType(name: string, attributes: any[]) {
    return this.prisma.objectType.create({
      data: { name, attributes },
    });
  }

  async listTypes() {
    return this.prisma.objectType.findMany({ orderBy: { name: 'asc' } });
  }

  async createObject(typeName: string, attributes: any) {
    const type = await this.prisma.objectType.findUnique({ where: { name: typeName } });
    if (!type) throw new NotFoundException(`ObjectType ${typeName} not found`);
    const obj = await this.prisma.businessObject.create({
      data: { typeId: type.id, attributes },
    });
    return obj;
  }

  async listObjects(typeName?: string) {
    const where = typeName ? { type: { name: typeName } } : {};
    return this.prisma.businessObject.findMany({
      where,
      include: { type: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getObject(id: string) {
    const obj = await this.prisma.businessObject.findUnique({
      where: { id },
      include: { type: true, events: true, decisions: true },
    });
    if (!obj) throw new NotFoundException(`Object ${id} not found`);
    return obj;
  }

  async updateObject(id: string, attributes: any) {
    await this.getObject(id);
    return this.prisma.businessObject.update({
      where: { id },
      data: { attributes },
    });
  }
}
