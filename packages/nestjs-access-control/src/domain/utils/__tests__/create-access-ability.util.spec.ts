import { covers } from '@tsyche/assurance-ledger/covers';

import { createAccessAbility } from '../create-access-ability.util.js';

describe(createAccessAbility.name, () => {
  it(
    'allows nothing without rules',
    covers('ACCESS-SEC-004', () => {
      expect(createAccessAbility([]).can('read', 'user')).toEqual(false);
    }),
  );

  it(
    'lets a deny win over an allow that comes after it',
    covers('ACCESS-SEC-005', () => {
      const ability = createAccessAbility([
        { action: 'delete', subject: 'user', inverted: true },
        { action: 'delete', subject: 'user' },
      ]);

      expect(ability.can('delete', 'user')).toEqual(false);
      expect(ability.relevantRuleFor('delete', 'user')?.inverted).toEqual(true);
    }),
  );

  it(
    'matches a field and everything beneath it',
    covers('ACCESS-SEC-019', () => {
      const ability = createAccessAbility([
        { action: 'read', subject: 'user', fields: ['address'] },
      ]);

      expect(ability.can('read', 'user', 'address')).toEqual(true);
      expect(ability.can('read', 'user', 'address.city')).toEqual(true);
      expect(ability.can('read', 'user', 'addressBook')).toEqual(false);
      expect(ability.can('read', 'user', 'name')).toEqual(false);
    }),
  );

  it(
    'never treats a field as a pattern',
    covers('ACCESS-SEC-019', () => {
      const ability = createAccessAbility([
        { action: 'read', subject: 'user', fields: ['tags.*'] },
      ]);

      expect(ability.can('read', 'user', 'tags.first')).toEqual(false);
    }),
  );
});
