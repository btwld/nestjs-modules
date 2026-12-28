import { covers } from '@tsyche/assurance-ledger/covers';
import { mockDeep } from 'vitest-mock-extended';

import { type CanActivate, type ExecutionContext } from '@nestjs/common';

import { GuardsPolicy } from '../guards.policy.js';

describe(GuardsPolicy.name, () => {
  const context = mockDeep<ExecutionContext>();
  const guard: CanActivate = { canActivate: () => true };

  it(
    'should default enable to true and disable to always-false fn',
    covers('AUTHN-SEC-055', () => {
      const policy = new GuardsPolicy();

      expect(policy.enable).toBe(true);
      expect(policy.disable(context, guard)).toBe(false);
    }),
  );

  it(
    'should apply provided enable flag',
    covers('AUTHN-FEAT-010', () => {
      const policy = new GuardsPolicy({ enable: false });

      expect(policy.enable).toBe(false);
    }),
  );

  it(
    'should apply provided disable function',
    covers('AUTHN-FEAT-010', () => {
      const disableFn = vi.fn().mockReturnValue(true);
      const policy = new GuardsPolicy({ disable: disableFn });

      const result = policy.disable(context, guard);

      expect(result).toBe(true);
      expect(disableFn).toHaveBeenCalledWith(context, guard);
    }),
  );

  it('should create with empty settings object', () => {
    const policy = new GuardsPolicy({});

    expect(policy.enable).toBe(true);
    expect(policy.disable(context, guard)).toBe(false);
  });
});
