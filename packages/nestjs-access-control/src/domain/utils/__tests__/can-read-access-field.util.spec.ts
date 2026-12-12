import { covers } from '@tsyche/assurance-ledger/covers';

import { type AuthorityRuleInterface } from '@concepta/nestjs-core';

import { canReadAccessField } from '../can-read-access-field.util.js';
import { createAccessAbility } from '../create-access-ability.util.js';

describe(canReadAccessField.name, () => {
  // A route's query, as the response filter passes it: its action is the
  // write's, which must not decide what the response shows.
  const query = { resource: 'invoice', action: 'update' };
  const readable = (rules: AuthorityRuleInterface<string>[], path: string) =>
    canReadAccessField(createAccessAbility(rules), query, path);

  it('answers with the read rules, whatever the route action', () => {
    const rules: AuthorityRuleInterface<string>[] = [
      { action: 'update', subject: 'invoice' },
      { action: 'read', subject: 'invoice' },
      {
        action: 'update',
        subject: 'invoice',
        fields: ['amount'],
        inverted: true,
      },
      {
        action: 'read',
        subject: 'invoice',
        fields: ['notes'],
        inverted: true,
      },
    ];

    expect(readable(rules, 'amount')).toBe(true);
    expect(readable(rules, 'notes')).toBe(false);
  });

  // The empty path stands for the resource as a whole, for responses with
  // no fields: an allow naming only some fields doesn't read it.
  it(
    'answers for the resource as a whole on the empty path',
    covers('ACCESS-SEC-030', () => {
      expect(
        readable([{ action: 'read', subject: 'invoice', fields: ['id'] }], ''),
      ).toBe(false);
      expect(readable([{ action: 'read', subject: 'invoice' }], '')).toBe(true);
      expect(
        readable(
          [
            { action: 'read', subject: 'invoice' },
            {
              action: 'read',
              subject: 'invoice',
              fields: ['notes'],
              inverted: true,
            },
          ],
          '',
        ),
      ).toBe(true);
      expect(readable([{ action: 'update', subject: 'invoice' }], '')).toBe(
        false,
      );
    }),
  );

  it('reads nothing without a read rule', () => {
    expect(readable([{ action: 'update', subject: 'invoice' }], 'id')).toBe(
      false,
    );
  });
});
