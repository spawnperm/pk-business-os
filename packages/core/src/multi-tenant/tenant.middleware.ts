import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantContext } from './tenant-context';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly ctx: TenantContext) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const tenantKey = (req.headers['x-tenant'] as string) || 'lit_house';
    // Also set on req for backward compatibility
    const tenant = this.ctx.resolve(tenantKey);
    (req as any).tenant = tenant;
    // Run request in tenant context via AsyncLocalStorage
    this.ctx.runWithTenant(tenantKey, async () => {
      next();
    });
  }
}
