import { Injectable } from '@nestjs/common';

export type HookName = 'onActivate' | 'onDeactivate' | 'onEvent' | 'onTenantInit';

export interface HookHandler {
  plugin: string;
  hook: HookName;
  execute: (params: any) => Promise<void>;
}

@Injectable()
export class PluginHookService {
  private handlers: HookHandler[] = [];

  register(handler: HookHandler) {
    this.handlers.push(handler);
  }

  async emit(hook: HookName, params: any) {
    const relevant = this.handlers.filter(h => h.hook === hook);
    for (const handler of relevant) {
      await handler.execute(params);
    }
  }
}
