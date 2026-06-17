import type { ObjectTypeDef } from 'plugin-sdk';

export const objectTypes: ObjectTypeDef[] = [
  {
    name: 'member',
    attributes: [
      { name: 'name', type: 'string' },
      { name: 'email', type: 'string' },
      { name: 'phone', type: 'string' },
      { name: 'tier', type: 'string' },
      { name: 'status', type: 'string' },
    ],
  },
  {
    name: 'membershipTier',
    attributes: [
      { name: 'name', type: 'string' },
      { name: 'price', type: 'number' },
      { name: 'period', type: 'string' },
      { name: 'description', type: 'string' },
    ],
  },
  {
    name: 'subscription',
    attributes: [
      { name: 'type', type: 'string' },
      { name: 'period', type: 'string' },
      { name: 'price', type: 'number' },
      { name: 'autoRenew', type: 'boolean' },
      { name: 'validUntil', type: 'string' },
      { name: 'memberId', type: 'string' },
    ],
  },
  {
    name: 'benefit',
    attributes: [
      { name: 'title', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'discount', type: 'number' },
      { name: 'type', type: 'string' },
    ],
  },
  {
    name: 'giftCertificate',
    attributes: [
      { name: 'code', type: 'string' },
      { name: 'amount', type: 'number' },
      { name: 'message', type: 'string' },
      { name: 'status', type: 'string' },
      { name: 'validUntil', type: 'string' },
    ],
  },
];
