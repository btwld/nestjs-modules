import { covers } from '@tsyche/assurance-ledger/covers';

import { sanitizeForMessage } from '../validation.js';

describe('sanitizeForMessage', () => {
  test.for([
    { name: 'less-than', char: '<' },
    { name: 'greater-than', char: '>' },
    { name: 'double quote', char: '"' },
    { name: 'single quote', char: "'" },
    { name: 'ampersand', char: '&' },
    { name: 'backtick', char: '`' },
    { name: 'NUL', char: String.fromCharCode(0x00) },
    { name: 'tab', char: String.fromCharCode(0x09) },
    { name: 'line feed', char: String.fromCharCode(0x0a) },
    { name: 'carriage return', char: String.fromCharCode(0x0d) },
    { name: 'escape', char: String.fromCharCode(0x1b) },
    { name: 'unit separator', char: String.fromCharCode(0x1f) },
    { name: 'delete', char: String.fromCharCode(0x7f) },
    { name: 'next line', char: String.fromCharCode(0x85) },
    { name: 'control U+009F', char: String.fromCharCode(0x9f) },
    { name: 'line separator', char: String.fromCharCode(0x2028) },
    { name: 'paragraph separator', char: String.fromCharCode(0x2029) },
  ])(
    'should remove $name',
    covers('CRUD-SEC-017', ({ char }) => {
      expect(sanitizeForMessage(`a${char}b`)).toEqual('ab');
    }),
  );

  it(
    'should keep at most 100 characters',
    covers('CRUD-SEC-017', () => {
      expect(sanitizeForMessage('x'.repeat(150))).toEqual('x'.repeat(100));
    }),
  );

  it('should keep other text as it is', () => {
    expect(sanitizeForMessage('name.é_1 ü')).toEqual('name.é_1 ü');
  });
});
