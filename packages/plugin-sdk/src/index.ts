export interface PluginManifest {
  name: string;
  version: string;
  description?: string;
  dependencies: string[];
  objectTypes: ObjectTypeDef[];
  rules: RuleDef[];
  hooks: string[];
}

export interface ObjectTypeDef {
  name: string;
  attributes: AttributeDef[];
}

export interface AttributeDef {
  name: string;
  type: string;
}

export interface RuleDef {
  name: string;
  objectType: string;
  autonomyLevel: number;
  actions: string[];
}

export type HookName = 'onActivate' | 'onDeactivate' | 'onEvent' | 'onTenantInit';

export interface HookParams {
  tenantKey: string;
  createObject: (type: string, attrs: any) => Promise<any>;
  updateObject: (id: string, attrs: any) => Promise<any>;
  recordEvent: (objectId: string, action: string, actor: string) => Promise<any>;
}

export interface PluginHooks {
  onActivate?: (params: HookParams) => Promise<void>;
  onDeactivate?: (params: HookParams) => Promise<void>;
  onEvent?: (params: HookParams & { event: any }) => Promise<void>;
}

export interface PluginDefinition {
  name: string;
  version: string;
  objectTypes: ObjectTypeDef[];
  rules: RuleDef[];
  hooks: PluginHooks;
}
