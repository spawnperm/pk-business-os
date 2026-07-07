import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { TenantContext } from '../multi-tenant/tenant-context';

export interface AgentConfig {
  role: string;
  type: string;
  tools: string[];
  instructions: string;
  defaultAutonomyLevel: number;
}

const PREDEFINED_AGENTS: Record<string, AgentConfig> = {
  sales_followup: {
    role: 'sales_followup',
    type: 'vertical',
    tools: ['wiki', 'crm-read', 'email-draft'],
    instructions: 'You are a sales followup agent. After a meeting or demo, follow up with relevant information and next steps. Be professional and timely.',
    defaultAutonomyLevel: 2,
  },
  lead_qualifier: {
    role: 'lead_qualifier',
    type: 'vertical',
    tools: ['web-search', 'wiki', 'crm-read'],
    instructions: 'You qualify inbound leads by researching the company, their industry, and potential fit. Provide a qualification score and rationale.',
    defaultAutonomyLevel: 1,
  },
  support_triage: {
    role: 'support_triage',
    type: 'vertical',
    tools: ['wiki', 'crm-read'],
    instructions: 'You triage support requests by priority and category. Route to the appropriate team member.',
    defaultAutonomyLevel: 1,
  },
};

@Injectable()
export class AgentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantContext,
  ) {}

  private get tenantKey(): string {
    return this.tenant.currentKey;
  }

  getPredefined(role: string): AgentConfig | undefined {
    return PREDEFINED_AGENTS[role];
  }

  listPredefined(): AgentConfig[] {
    return Object.values(PREDEFINED_AGENTS);
  }

  async list() {
    return this.prisma.aiAgent.findMany({
      where: { tenantKey: this.tenantKey },
      orderBy: { role: 'asc' },
    });
  }

  async findActiveByRole(role: string) {
    return this.prisma.aiAgent.findFirst({
      where: { tenantKey: this.tenantKey, role, isActive: true },
    });
  }

  async create(dto: {
    role: string;
    type: string;
    autonomyLevel: number;
    tools: string[];
    instructions?: string;
  }) {
    return this.prisma.aiAgent.create({
      data: {
        tenantKey: this.tenantKey,
        role: dto.role,
        type: dto.type || 'vertical',
        autonomyLevel: dto.autonomyLevel,
        tools: dto.tools,
        instructions: dto.instructions || '',
      },
    });
  }

  async updateAutonomy(id: string, autonomyLevel: number) {
    // Verify agent belongs to current tenant
    const agent = await this.prisma.aiAgent.findFirst({
      where: { id, tenantKey: this.tenantKey },
    });
    if (!agent) throw new Error(`Agent ${id} not found for tenant ${this.tenantKey}`);

    return this.prisma.aiAgent.update({
      where: { id },
      data: { autonomyLevel },
    });
  }
}
