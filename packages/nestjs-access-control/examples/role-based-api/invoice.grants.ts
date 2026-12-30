import { type AccessGrants } from '@bitwild/nestjs-access-control';
import { type AuthorityRuleInterface } from '@bitwild/nestjs-core';

// Typed as rules first, so a mistyped action fails to compile. AccessGrants
// takes any action.
const admin: AuthorityRuleInterface[] = [
  { action: ['create', 'read', 'update', 'delete'], subject: 'invoice' },
];

const accountant: AuthorityRuleInterface[] = [
  { action: ['create', 'read', 'update'], subject: 'invoice' },
  {
    action: 'update',
    subject: 'invoice',
    fields: ['amount'],
    inverted: true,
    reason: 'an amount changes only through a credit note',
  },
];

const viewer: AuthorityRuleInterface[] = [
  { action: 'read', subject: 'invoice' },
  {
    action: 'read',
    subject: 'invoice',
    fields: ['internalNotes'],
    inverted: true,
  },
];

/**
 * What each role may do with invoices.
 */
export const invoiceGrants: AccessGrants = {
  'role:admin': admin,
  'role:accountant': accountant,
  'role:viewer': viewer,
};

/**
 * Each user's roles, standing in for your user directory.
 */
export const userRoles: Record<string, string[]> = {
  ada: ['admin'],
  ben: ['accountant'],
  cy: ['viewer'],
  dee: [],
};
