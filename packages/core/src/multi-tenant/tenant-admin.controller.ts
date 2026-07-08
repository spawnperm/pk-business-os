import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateTenantDto } from '../common/dto/create-tenant.dto';

@Controller('admin/tenants')
export class TenantAdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  async create(@Body() dto: CreateTenantDto) {
    return this.prisma.tenant.create({ data: dto });
  }

  @Get()
  async list() {
    return this.prisma.tenant.findMany({ include: { plugins: true } });
  }

  @Get(':key')
  async get(@Param('key') key: string) {
    return this.prisma.tenant.findUnique({ where: { key }, include: { plugins: true } });
  }
}
