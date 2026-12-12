import { fileURLToPath } from 'url';

import { covers } from '@tsyche/assurance-ledger/covers';

import {
  RuntimeException,
  type RuntimeExceptionFault,
} from '@concepta/nestjs-core';
import { collectRuntimeExceptionClassNames } from '@concepta/nestjs-core/testing';

import { AccessControlException } from '../domain/exceptions/access-control.exception.js';
import { AccessRefusedException } from '../domain/exceptions/access-refused.exception.js';
import { AccessRulesInvalidException } from '../domain/exceptions/access-rules-invalid.exception.js';

/**
 * Anti-drift check: every `RuntimeException` subclass in this package states
 * an expected `fault` here. A row names the claims its checks
 * cover.
 */
const CASES: {
  name: string;
  build: () => RuntimeException;
  fault: RuntimeExceptionFault;
  errorCode: string;
  covered: readonly string[];
}[] = [
  {
    name: 'AccessControlException',
    errorCode: 'ACCESS_CONTROL_ERROR',
    build: () => new AccessControlException(),
    fault: 'internal',
    covered: ['ACCESS-INV-005'],
  },
  {
    name: 'AccessRefusedException',
    errorCode: 'ACCESS_REFUSED_ERROR',
    build: () =>
      new AccessRefusedException({
        action: 'read',
        resource: 'user',
        refusal: 'no-grant',
      }),
    fault: 'client',
    covered: ['ACCESS-SEC-023'],
  },
  {
    name: 'AccessRulesInvalidException',
    errorCode: 'ACCESS_RULES_INVALID_ERROR',
    build: () => new AccessRulesInvalidException(['problem']),
    fault: 'usage',
    covered: [],
  },
];

const SRC_DIR = fileURLToPath(new URL('..', import.meta.url));

/**
 * Apply a row's cover, handed the test's context. covers() refuses an empty
 * list of ids, so a row that covers nothing runs its body bare.
 */
const coveredBy =
  (ids: readonly string[], body: () => void) => (ctx: unknown) =>
    ids.length > 0 ? covers(ids, (_ctx: unknown) => body())(ctx) : body();

describe('exception fault classification', () => {
  // A row's ids are known only inside the test, so its cover is applied
  // there, handed the test's context.
  it.for(CASES)('$name has fault=$fault', ({ build, fault, covered }, ctx) =>
    coveredBy(covered, () => {
      expect(build().fault).toEqual(fault);
    })(ctx),
  );

  it.for(CASES)(
    '$name has errorCode=$errorCode',
    ({ build, errorCode, covered }, ctx) =>
      coveredBy(covered, () => {
        expect(build().errorCode).toEqual(errorCode);
      })(ctx),
  );

  // With the check below, CASES is every exception the package defines.
  it.for(CASES)('$name extends AccessControlException', ({ build }, ctx) =>
    covers('ACCESS-FEAT-027', (_ctx: unknown) => {
      expect(build()).toBeInstanceOf(AccessControlException);
    })(ctx),
  );

  it('every RuntimeException subclass in this package is listed above', async () => {
    const discovered = await collectRuntimeExceptionClassNames(
      SRC_DIR,
      RuntimeException,
    );
    const expected = new Set(CASES.map((c) => c.build().constructor.name));
    const missing = discovered.filter((name) => !expected.has(name));
    expect(missing).toEqual([]);
  });

  it(
    'refuses with 403',
    covers('ACCESS-SEC-023', () => {
      expect(
        new AccessRefusedException({
          action: 'read',
          resource: 'user',
          refusal: 'denied',
        }).getStatus(),
      ).toEqual(403);
    }),
  );
});
