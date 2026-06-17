import type { RuleDef } from 'plugin-sdk';

export const defaultRules: RuleDef[] = [
  { name: 'Auto-renew subscription', objectType: 'subscription', autonomyLevel: 3, actions: ['renew'] },
  { name: 'Tier upgrade approval', objectType: 'member', autonomyLevel: 2, actions: ['tier_upgrade'] },
  { name: 'Member ban', objectType: 'member', autonomyLevel: 0, actions: ['ban'] },
];
