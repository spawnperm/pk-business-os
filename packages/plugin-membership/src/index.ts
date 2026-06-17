import type { PluginDefinition, HookParams } from 'plugin-sdk';
import { objectTypes } from './objects';
import { defaultRules } from './rules';

const plugin: PluginDefinition = {
  name: 'membership',
  version: '1.0.0',
  objectTypes,
  rules: defaultRules,
  hooks: {
    onActivate: async (params: HookParams) => {
      const tiers = [
        { name: 'friend', price: 300, period: 'monthly', description: 'Базовая подписка, скидка 5%' },
        { name: 'vip', price: 1000, period: 'monthly', description: 'Привилегии + ранний доступ' },
        { name: 'patron', price: 3000, period: 'monthly', description: 'Всё включено + персональные экскурсии' },
      ];
      for (const tier of tiers) {
        try { await params.createObject('membershipTier', tier); } catch {}
      }
    },
    onEvent: async (params: HookParams & { event: any }) => {
      if (params.event.action === 'member.joined') {
        try { await params.updateObject(params.event.objectId, { tier: 'friend' }); } catch {}
      }
    },
  },
};

export default plugin;
