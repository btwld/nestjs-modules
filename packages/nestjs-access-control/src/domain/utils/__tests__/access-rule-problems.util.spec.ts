import { covers } from '@tsyche/assurance-ledger/covers';

import { actorKeys } from '@concepta/nestjs-core';

import { accessGrantsProblems } from '../access-rule-problems.util.js';

describe(accessGrantsProblems.name, () => {
  it(
    'accepts grants keyed by role and system actors',
    covers(['ACCESS-INV-001', 'ACCESS-FEAT-020'], () => {
      expect(
        accessGrantsProblems({
          'role:admin': [
            { action: 'read', subject: 'user' },
            { action: ['update', 'approve'], subject: ['user', 'org'] },
          ],
          'system:agile': [{ action: 'read', subject: 'user' }],
        }),
      ).toEqual([]);
    }),
  );

  it(
    'refuses a key that names no actor kind, and each unusable rule set',
    covers('ACCESS-INV-001', () => {
      expect(
        accessGrantsProblems({
          admin: [{ action: 'read', subject: 'user' }],
          'role:clerk': [{ action: 'read:any', subject: 'user' }],
          'system:agile': [{ action: 'read', subject: 'user' }],
        }),
      ).toEqual([
        'grants key "admin": must be role:<name> or system:<name>',
        'role:clerk rule 0: action "read:any" must be a verb, such as read or approve',
      ]);
    }),
  );

  it(
    'refuses a key with anything before the actor kind, or a name a space starts or ends',
    covers('ACCESS-INV-001', () => {
      expect(
        accessGrantsProblems({
          'xrole:clerk': [],
          'role: clerk': [],
          'role:clerk ': [],
        }),
      ).toEqual([
        'grants key "xrole:clerk": must be role:<name> or system:<name>',
        'grants key "role: clerk": must be role:<name> or system:<name>',
        'grants key "role:clerk ": must be role:<name> or system:<name>',
      ]);
    }),
  );

  it(
    'accepts a role named with a space, as actorKeys keys it',
    covers('ACCESS-INV-001', () => {
      expect(
        accessGrantsProblems({
          [actorKeys({ kind: 'role', roles: ['head clerk'] })[0] ?? '']: [],
        }),
      ).toEqual([]);
    }),
  );
});
