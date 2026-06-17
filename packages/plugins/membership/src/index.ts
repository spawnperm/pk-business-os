import { objectTypes } from './objects';
import { defaultRules } from './rules';

export const plugin = {
  name: 'membership',
  version: '1.0.0',
  objectTypes,
  rules: defaultRules,

  hooks: {
    onActivate: async (params: { tenantKey: string; createObject: (type: string, attrs: any) => any }) => {
      const { tenantKey, createObject } = params;
      const tiers = [
        { name: 'friend', price: 300, period: 'monthly', description: 'Базовая подписка, скидка 5%' },
        { name: 'vip', price: 1000, period: 'monthly', description: 'Привилегии + ранний доступ' },
        { name: 'patron', price: 3000, period: 'monthly', description: 'Всё включено + персональные экскурсии' },
      ];
      for (const tier of tiers) {
        try { await createObject('membershipTier', tier); } catch {}
      }
    },

    onEvent: async (params: { event: any; updateObject: (id: string, attrs: any) => any }) => {
      const { event, updateObject } = params;
      if (event.action === 'member.joined') {
        try { await updateObject(event.objectId, { tier: 'friend' }); } catch {}
      }
    },
  },
};
