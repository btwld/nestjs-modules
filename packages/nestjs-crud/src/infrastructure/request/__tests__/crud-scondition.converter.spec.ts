import { covers } from '@tsyche/assurance-ledger/covers';

import {
  Where,
  WhereCompoundOperator,
  WhereOperator,
} from '@bitwild/nestjs-repository';

import { type SCondition } from '../crud-query.types.js';
import { SConditionConverter } from '../crud-scondition.converter.js';
import { CrudQueryParserException } from '../exceptions/crud-query-parser.exception.js';

interface TestEntity {
  id: string;
  name: string;
  age: number;
  status: string;
}

describe('SConditionConverter', () => {
  describe('empty / falsy inputs', () => {
    it('should return undefined for empty object', () => {
      const result = SConditionConverter.convert<TestEntity>({});
      expect(result).toEqual(undefined);
    });

    it('should return undefined for undefined search', () => {
      const result = SConditionConverter.convert<TestEntity>(
        undefined as unknown as SCondition<TestEntity>,
      );
      expect(result).toEqual(undefined);
    });

    it('should return undefined for null search', () => {
      const result = SConditionConverter.convert<TestEntity>(
        null as unknown as SCondition<TestEntity>,
      );
      expect(result).toEqual(undefined);
    });
  });

  describe('simple field equality', () => {
    it('should convert single string field to eq condition', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: 'John',
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.EQ,
        value: 'John',
      });
    });

    it('should convert numeric field to eq condition', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: 25,
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.EQ,
        value: 25,
      });
    });
  });

  describe('null and undefined fields', () => {
    it('should convert null field to isNull condition', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: null,
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.IS_NULL,
      });
    });

    it('should convert undefined field to isNull condition', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: undefined,
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.IS_NULL,
      });
    });
  });

  describe('multiple fields', () => {
    it('should wrap multiple fields in and compound', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: 'John',
        status: 'active',
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          { field: 'name', operator: WhereOperator.EQ, value: 'John' },
          { field: 'status', operator: WhereOperator.EQ, value: 'active' },
        ],
      });
    });

    it('should handle mix of eq and isNull fields', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: 'John',
        status: null,
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          { field: 'name', operator: WhereOperator.EQ, value: 'John' },
          { field: 'status', operator: WhereOperator.IS_NULL },
        ],
      });
    });
  });

  describe('operator objects', () => {
    it('should convert $eq operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $eq: 18 },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.EQ,
        value: 18,
      });
    });

    it('should convert $ne operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        status: { $ne: 'inactive' },
      });
      expect(result).toEqual({
        field: 'status',
        operator: WhereOperator.NE,
        value: 'inactive',
      });
    });

    it('should convert $gt operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $gt: 18 },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.GT,
        value: 18,
      });
    });

    it('should convert $gte operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $gte: 18 },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.GTE,
        value: 18,
      });
    });

    it('should convert $lt operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $lt: 65 },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.LT,
        value: 65,
      });
    });

    it('should convert $lte operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $lte: 65 },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.LTE,
        value: 65,
      });
    });

    it('should convert $starts operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $starts: 'Jo' },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.STARTS,
        value: 'Jo',
      });
    });

    it('should convert $nstarts operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $nstarts: 'Jo' },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.NSTARTS,
        value: 'Jo',
      });
    });

    it('should convert $ends operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $ends: 'hn' },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.ENDS,
        value: 'hn',
      });
    });

    it('should convert $nends operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $nends: 'hn' },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.NENDS,
        value: 'hn',
      });
    });

    it('should convert $contains operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $contains: 'oh' },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.CONTAINS,
        value: 'oh',
      });
    });

    it('should convert $ncontains operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $ncontains: 'oh' },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.NCONTAINS,
        value: 'oh',
      });
    });

    it('should convert $in operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        status: { $in: ['active', 'pending'] as unknown as string },
      });
      expect(result).toEqual({
        field: 'status',
        operator: WhereOperator.IN,
        value: ['active', 'pending'],
      });
    });

    it('should convert $nin operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        status: { $nin: ['deleted', 'banned'] as unknown as string },
      });
      expect(result).toEqual({
        field: 'status',
        operator: WhereOperator.NIN,
        value: ['deleted', 'banned'],
      });
    });

    it('should convert $null operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $null: true },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.IS_NULL,
      });
    });

    it('should convert $nnull operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        name: { $nnull: true },
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.NOT_NULL,
      });
    });

    it('should convert $between operator', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $between: [18, 65] as unknown as number },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.BETWEEN,
        value: [18, 65],
      });
    });
  });

  describe('multiple operators on same field', () => {
    it('should wrap two operators in and compound', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $gt: 18, $lt: 65 },
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          { field: 'age', operator: WhereOperator.GT, value: 18 },
          { field: 'age', operator: WhereOperator.LT, value: 65 },
        ],
      });
    });
  });

  describe('top-level $or', () => {
    it('should convert $or with two conditions to or compound', () => {
      const result = SConditionConverter.convert<TestEntity>({
        $or: [{ name: 'Alice' }, { name: 'Bob' }],
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.OR,
        conditions: [
          { field: 'name', operator: WhereOperator.EQ, value: 'Alice' },
          { field: 'name', operator: WhereOperator.EQ, value: 'Bob' },
        ],
      });
    });
  });

  describe('top-level $and', () => {
    it('should convert $and with two single-field conditions', () => {
      const result = SConditionConverter.convert<TestEntity>({
        $and: [{ name: 'Alice' }, { status: 'active' }],
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          { field: 'name', operator: WhereOperator.EQ, value: 'Alice' },
          { field: 'status', operator: WhereOperator.EQ, value: 'active' },
        ],
      });
    });

    it(
      'should return undefined for empty $and array',
      covers('CRUD-SEC-028', () => {
        const result = SConditionConverter.convert<TestEntity>({
          $and: [],
        });
        expect(result).toEqual(undefined);
      }),
    );

    it('should unwrap single $and branch', () => {
      const result = SConditionConverter.convert<TestEntity>({
        $and: [{ name: 'Alice' }],
      });
      expect(result).toEqual({
        field: 'name',
        operator: WhereOperator.EQ,
        value: 'Alice',
      });
    });

    it('should return undefined when all $and branches are empty', () => {
      const result = SConditionConverter.convert<TestEntity>({
        $and: [{}, {}],
      });
      expect(result).toEqual(undefined);
    });
  });

  describe('fields combined with $or', () => {
    it(
      'should combine field conditions with $or using and',
      covers('CRUD-SEC-028', () => {
        const result = SConditionConverter.convert<TestEntity>({
          status: 'active',
          $or: [{ name: 'Alice' }, { name: 'Bob' }],
        });
        expect(result).toEqual({
          operator: WhereCompoundOperator.AND,
          conditions: [
            { field: 'status', operator: WhereOperator.EQ, value: 'active' },
            {
              operator: WhereCompoundOperator.OR,
              conditions: [
                { field: 'name', operator: WhereOperator.EQ, value: 'Alice' },
                { field: 'name', operator: WhereOperator.EQ, value: 'Bob' },
              ],
            },
          ],
        });
      }),
    );
  });

  describe('branches keep every key they hold', () => {
    it(
      'should AND the keys of each $and branch',
      covers('CRUD-SEC-028', () => {
        const result = SConditionConverter.convert<TestEntity>({
          $and: [{ name: 'Alice', status: 'active' }, { age: 3 }],
        });
        expect(result).toEqual(
          Where.and(
            Where.and(Where.eq('name', 'Alice'), Where.eq('status', 'active')),
            Where.eq('age', 3),
          ),
        );
      }),
    );

    it(
      'should AND the keys of each $or branch, and OR the branches',
      covers('CRUD-SEC-028', () => {
        const result = SConditionConverter.convert<TestEntity>({
          $or: [{ name: 'Alice', status: 'active' }, { name: 'Bob' }],
        });
        expect(result).toEqual(
          Where.or(
            Where.and(Where.eq('name', 'Alice'), Where.eq('status', 'active')),
            Where.eq('name', 'Bob'),
          ),
        );
      }),
    );

    it(
      'should keep a nested branch’s keys together',
      covers('CRUD-SEC-028', () => {
        const result = SConditionConverter.convert<TestEntity>({
          $or: [
            { $and: [{ name: 'Alice' }, { status: 'active' }] },
            { name: 'Bob', age: 3 },
          ],
        });
        expect(result).toEqual(
          Where.or(
            Where.and(Where.eq('name', 'Alice'), Where.eq('status', 'active')),
            Where.and(Where.eq('name', 'Bob'), Where.eq('age', 3)),
          ),
        );
      }),
    );

    test.for([
      {
        name: 'a field beside $and',
        json: '{"$and":[{"name":"Alice"}],"status":"active"}',
      },
      {
        name: '$or beside $and',
        json: '{"$and":[{"name":"Alice"}],"$or":[{"status":"active"}]}',
      },
      { name: '$and that is not an array', json: '{"$and":{"name":"A"}}' },
      { name: '$or that is not an array', json: '{"$or":{"name":"A"}}' },
      { name: 'an array as a field’s value', json: '{"name":["A","B"]}' },
      {
        name: 'an array as a field’s value beside a condition',
        json: '{"name":["A","B"],"status":"active"}',
      },
      {
        name: 'an array as a field’s value in a branch',
        json: '{"$or":[{"name":["A"]},{"status":"active"}]}',
      },
      { name: 'an $or branch that is not an object', json: '{"$or":["A"]}' },
      { name: 'an $or branch that is null', json: '{"$or":[null]}' },
      { name: 'an $or with no branches', json: '{"$or":[]}' },
      {
        name: 'an $or with no branches beside a field',
        json: '{"status":"active","$or":[]}',
      },
      {
        name: 'an $or branch with no condition',
        json: '{"$or":[{"name":"A"},{}]}',
      },
      {
        name: 'an $or branch that is an empty $and',
        json: '{"$or":[{"name":"A"},{"$and":[]}]}',
      },
      {
        name: 'an $or with no branches inside an $and',
        json: '{"$and":[{"name":"A"},{"$or":[]}]}',
      },
      {
        name: 'an $and branch that is an array',
        json: '{"$and":[[],{"name":"A"}]}',
      },
    ])(
      'should refuse $name with 400',
      covers('CRUD-SEC-028', ({ json }) => {
        expect(() =>
          SConditionConverter.convert<TestEntity>(JSON.parse(json)),
        ).toThrow(CrudQueryParserException);
      }),
    );
  });

  describe('nested $or within field operators', () => {
    it('should handle $or with single operator inside field', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $or: { $eq: 18 } },
      });
      expect(result).toEqual({
        field: 'age',
        operator: WhereOperator.EQ,
        value: 18,
      });
    });

    it('should handle $or with multiple operators inside field', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $or: { $null: true, $eq: 0 } },
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.OR,
        conditions: [
          { field: 'age', operator: WhereOperator.EQ, value: 0 },
          { field: 'age', operator: WhereOperator.IS_NULL },
        ],
      });
    });

    it('should combine top-level operators with nested $or', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $gt: 0, $or: { $null: true, $eq: 0 } },
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          { field: 'age', operator: WhereOperator.GT, value: 0 },
          {
            operator: WhereCompoundOperator.OR,
            conditions: [
              { field: 'age', operator: WhereOperator.EQ, value: 0 },
              { field: 'age', operator: WhereOperator.IS_NULL },
            ],
          },
        ],
      });
    });
  });

  describe('validation errors', () => {
    it('should keep a Date a default filter compares with', () => {
      const since = new Date(0);

      expect(
        SConditionConverter.convert<TestEntity>({
          $and: [{ age: { $gt: since } }, { age: { $in: [since] } }],
        }),
      ).toEqual(Where.and(Where.gt('age', since), Where.in('age', [since])));
    });

    it(
      'should throw CrudQueryParserException for $in with non-array value',
      covers('CRUD-SEC-012', () => {
        expect(() =>
          SConditionConverter.convert<TestEntity>({
            status: { $in: 'not-array' },
          }),
        ).toThrow(CrudQueryParserException);
      }),
    );

    it('should throw CrudQueryParserException for $nin with non-array value', () => {
      expect(() =>
        SConditionConverter.convert<TestEntity>({
          status: { $nin: 'not-array' },
        }),
      ).toThrow(CrudQueryParserException);
    });

    it('should throw with message containing "requires array" for $in', () => {
      expect(() =>
        SConditionConverter.convert<TestEntity>({
          status: { $in: 'not-array' },
        }),
      ).toThrow(/requires array/);
    });

    it(
      'should throw CrudQueryParserException for $between with single element',
      covers('CRUD-SEC-012', () => {
        expect(() =>
          SConditionConverter.convert<TestEntity>({
            age: { $between: [1] as unknown as number },
          }),
        ).toThrow(CrudQueryParserException);
      }),
    );

    it('should throw CrudQueryParserException for $between with non-array', () => {
      expect(() =>
        SConditionConverter.convert<TestEntity>({
          age: { $between: 42 as unknown as number },
        }),
      ).toThrow(CrudQueryParserException);
    });

    it('should throw with BETWEEN message for invalid $between', () => {
      expect(() =>
        SConditionConverter.convert<TestEntity>({
          age: { $between: [1] as unknown as number },
        }),
      ).toThrow(/BETWEEN operator requires an array with two elements/);
    });

    it('should throw CrudQueryParserException for empty operator object', () => {
      expect(() =>
        SConditionConverter.convert<TestEntity>({
          age: {} as unknown as number,
        }),
      ).toThrow(CrudQueryParserException);
    });

    it('should throw with "Empty filter operator object" message', () => {
      expect(() =>
        SConditionConverter.convert<TestEntity>({
          age: {} as unknown as number,
        }),
      ).toThrow(/Empty filter operator object/);
    });
  });

  describe('nested and complex scenarios', () => {
    it('should handle nested $or within $and', () => {
      const result = SConditionConverter.convert<TestEntity>({
        $and: [
          { $or: [{ name: 'Alice' }, { name: 'Bob' }] },
          { status: 'active' },
        ],
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          {
            operator: WhereCompoundOperator.OR,
            conditions: [
              { field: 'name', operator: WhereOperator.EQ, value: 'Alice' },
              { field: 'name', operator: WhereOperator.EQ, value: 'Bob' },
            ],
          },
          { field: 'status', operator: WhereOperator.EQ, value: 'active' },
        ],
      });
    });

    it('should handle operator objects mixed with $or at top level', () => {
      const result = SConditionConverter.convert<TestEntity>({
        age: { $gte: 18 },
        $or: [{ status: 'active' }, { status: 'pending' }],
      });
      expect(result).toEqual({
        operator: WhereCompoundOperator.AND,
        conditions: [
          { field: 'age', operator: WhereOperator.GTE, value: 18 },
          {
            operator: WhereCompoundOperator.OR,
            conditions: [
              { field: 'status', operator: WhereOperator.EQ, value: 'active' },
              {
                field: 'status',
                operator: WhereOperator.EQ,
                value: 'pending',
              },
            ],
          },
        ],
      });
    });
  });
});
