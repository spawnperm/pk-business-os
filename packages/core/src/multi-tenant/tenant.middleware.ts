import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenant: TenantService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const tenantKey = (req.headers['x-tenant'] as string) || 'lit_house';
    const tenant = this.tenant.resolve(tenantKey);
    (req as any).tenant = tenant;
    next();
  }
}
