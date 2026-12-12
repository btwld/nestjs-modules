import { covers } from '@tsyche/assurance-ledger/covers';

import { BadRequestException } from '@nestjs/common';

import { parseIfMatch } from '../crud-precondition.parser.js';

describe('parseIfMatch', () => {
  it(
    'should sanitize the header value it echoes',
    covers('CRUD-SEC-017', () => {
      expect(() => parseIfMatch(`<"3">${String.fromCharCode(0x1b)}x`)).toThrow(
        new BadRequestException(
          "Invalid If-Match header '3x': expected a single strong " +
            'entity-tag (e.g. "3") or *',
        ),
      );
    }),
  );
});
