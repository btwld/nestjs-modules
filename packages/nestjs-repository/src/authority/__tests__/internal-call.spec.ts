import { covers } from '@tsyche/assurance-ledger/covers';

import * as conformanceEntry from '../../conformance-adapter.js';
import * as entry from '../../index.js';
import * as caslEntry from '../../optional-casl.js';
import * as outboxEntry from '../../optional-outbox.js';
import * as testingEntry from '../../testing.js';
import * as marks from '../internal-call.js';

describe('the marks of the calls the repository makes itself', () => {
  const repository = {};
  const another = {};

  it(
    'should hold for the options object it was made with, on the repository it names',
    covers('REPOSITORY-SEC-033', () => {
      const options = marks.internalCall({ ctx: {} }, repository);

      expect(marks.isInternalCall(options, repository)).toEqual(true);
      expect(marks.isInternalCall(options, another)).toEqual(false);
      expect(marks.isInternalCall({ ...options }, repository)).toEqual(false);
      expect(marks.isInternalCall(options.ctx, repository)).toEqual(false);
      expect(marks.isInternalCall(undefined, repository)).toEqual(false);
    }),
  );

  it(
    'should link columns for the options object it was made with, on the repository it names',
    covers('REPOSITORY-SEC-033', () => {
      const options = marks.linkedCall({ ctx: {} }, repository, ['invoiceId']);

      expect(marks.linkedColumns(options, repository)).toEqual(['invoiceId']);
      expect(marks.linkedColumns(options, another)).toEqual([]);
      expect(marks.linkedColumns({ ...options }, repository)).toEqual([]);
      expect(marks.linkedColumns(options.ctx, repository)).toEqual([]);
      expect(marks.linkedColumns(undefined, repository)).toEqual([]);
    }),
  );

  it(
    'should be exported from no entry point',
    covers('REPOSITORY-SEC-033', () => {
      const functions: unknown[] = Object.values(marks);

      expect(functions).toHaveLength(4);
      expect(
        [entry, caslEntry, outboxEntry, testingEntry, conformanceEntry].flatMap(
          (exported) =>
            Object.entries(exported)
              .filter(([, value]) => functions.includes(value))
              .map(([name]) => name),
        ),
      ).toEqual([]);
    }),
  );
});
