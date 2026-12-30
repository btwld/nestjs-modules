import { covers } from '@tsyche/assurance-ledger/covers';

import { markPage } from '@bitwild/nestjs-core';

import {
  canReadAccessField,
  isReadAccessFieldDenied,
} from '../can-read-access-field.util.js';
import { createAccessAbility } from '../create-access-ability.util.js';
import { projectAccessFields } from '../project-access-fields.util.js';

describe(projectAccessFields.name, () => {
  const only =
    (...paths: string[]) =>
    (path: string) =>
      paths.includes(path);

  /** Reads a `user` as the response filter does, by real rules. */
  const realReader =
    (rules: Parameters<typeof createAccessAbility>[0]) => (path: string) =>
      canReadAccessField(
        createAccessAbility(rules),
        { resource: 'user' },
        path,
      );

  /** May read a user, except `profile.ssn`, every item's `secret`, and `ssn`. */
  const READER = realReader([
    { action: 'read', subject: 'user' },
    {
      action: 'read',
      subject: 'user',
      fields: ['profile.ssn', 'items.secret', 'ssn'],
      inverted: true,
    },
  ]);

  it(
    'removes what the real rules deny, at any depth, dropping what is left empty',
    covers('ACCESS-SEC-029', () => {
      expect(
        projectAccessFields(
          {
            name: 'n',
            profile: { ssn: '1', city: 'c' },
            items: [{ secret: 's', ok: 1 }, { secret: 't' }],
          },
          READER,
        ),
      ).toEqual({ name: 'n', profile: { city: 'c' }, items: [{ ok: 1 }] });
      expect(
        projectAccessFields(
          { name: 'n', ssn: '1' },
          realReader([{ action: 'read', subject: 'user', fields: ['name'] }]),
        ),
      ).toEqual({ name: 'n' });
    }),
  );

  const aPage = () => ({
    data: [
      { firstName: 'J', phone: '1' },
      { firstName: 'K', phone: '2' },
    ],
    limit: 10,
    count: 2,
    total: 2,
    page: 1,
    pageCount: 1,
  });

  /** Filters as the response filter does: what may be read, what is denied. */
  const filtered = (
    value: unknown,
    rules: Parameters<typeof createAccessAbility>[0],
  ) => {
    const ability = createAccessAbility(rules);
    const query = { resource: 'user' };

    return projectAccessFields(
      value,
      (path) => canReadAccessField(ability, query, path),
      (path) => isReadAccessFieldDenied(ability, query, path),
    );
  };

  const twoItems = () => ({ data: aPage().data });

  it.for([
    { name: 'a marked page', denied: 'phone', value: () => markPage(aPage()) },
    { name: 'an unmarked page', denied: 'phone', value: aPage },
    { name: 'an unmarked page', denied: 'data.phone', value: aPage },
    {
      name: 'an unmarked data and total',
      denied: 'phone',
      value: () => ({ ...twoItems(), total: 2 }),
    },
    { name: 'an unmarked data alone', denied: 'phone', value: twoItems },
    { name: 'an unmarked data alone', denied: 'data.phone', value: twoItems },
  ])(
    'hides a field denied as $denied inside the items of $name',
    ({ denied, value }, ctx) =>
      covers('ACCESS-SEC-032', (_ctx: unknown) => {
        expect(
          filtered(value(), [
            { action: 'read', subject: 'user' },
            {
              action: 'read',
              subject: 'user',
              fields: [denied],
              inverted: true,
            },
          ]),
        ).toEqual({
          ...value(),
          data: [{ firstName: 'J' }, { firstName: 'K' }],
        });
      })(ctx),
  );

  it(
    'reads the items of an unmarked data by an allow under data, less what is denied at its own path',
    covers('ACCESS-SEC-032', () => {
      const value = { data: [{ id: 1, tags: ['a'], secret: 's' }, 'text'] };

      expect(
        filtered(value, [
          { action: 'read', subject: 'user', fields: ['data'] },
          {
            action: 'read',
            subject: 'user',
            fields: ['secret'],
            inverted: true,
          },
        ]),
      ).toEqual({ data: [{ id: 1, tags: ['a'] }, 'text'] });
    }),
  );

  it.for([
    {
      name: 'below a denied parent',
      denied: 'profile',
      item: { id: 1, profile: { ssn: '1' } },
      kept: { id: 1 },
    },
    {
      name: 'under a numeric key',
      denied: 'scores.secret',
      item: { id: 1, scores: { 0: { secret: 's', ok: 1 } } },
      kept: { id: 1, scores: { 0: { ok: 1 } } },
    },
    {
      name: 'in a data list of its own',
      denied: 'secret',
      item: { id: 1, data: [{ id: 2, secret: 's', data: [{ secret: 't' }] }] },
      kept: { id: 1, data: [{ id: 2 }] },
    },
  ])(
    'hides what is denied in an item $name, whether or not the page is marked',
    ({ denied, item, kept }, ctx) =>
      covers('ACCESS-SEC-032', (_ctx: unknown) => {
        const rules: Parameters<typeof createAccessAbility>[0] = [
          { action: 'read', subject: 'user' },
          { action: 'read', subject: 'user', fields: [denied], inverted: true },
        ];

        expect(filtered({ data: [item] }, rules)).toStrictEqual({
          data: [kept],
        });
        expect(filtered(markPage({ data: [item] }), rules)).toStrictEqual({
          data: [kept],
        });
      })(ctx),
  );

  it(
    'shows an unmarked page’s items to a reader allowed fields only under data, without its counters',
    covers('ACCESS-SEC-032', () => {
      expect(
        filtered(aPage(), [
          { action: 'read', subject: 'user', fields: ['data.firstName'] },
        ]),
      ).toStrictEqual({ data: [{ firstName: 'J' }, { firstName: 'K' }] });
    }),
  );

  it.for([
    { name: 'only a total', counters: { total: 2 } },
    { name: 'no counters', counters: {} },
  ])('filters the items of a marked page with $name', ({ counters }, ctx) =>
    covers('ACCESS-SEC-032', (_ctx: unknown) => {
      const page = () =>
        markPage({
          data: [{ firstName: 'J', phone: '1' }],
          ...counters,
        });
      const expected = { data: [{ firstName: 'J' }], ...counters };

      expect(
        projectAccessFields(
          page(),
          realReader([
            { action: 'read', subject: 'user' },
            {
              action: 'read',
              subject: 'user',
              fields: ['phone'],
              inverted: true,
            },
          ]),
        ),
      ).toEqual(expected);
      expect(
        projectAccessFields(
          page(),
          realReader([
            { action: 'read', subject: 'user', fields: ['firstName'] },
          ]),
        ),
      ).toEqual(expected);
    })(ctx),
  );

  it(
    'holds a deny on data.<field> of a record whose data is an array',
    covers('ACCESS-SEC-032', () => {
      expect(
        projectAccessFields(
          { data: [{ id: 1, secret: 's' }], label: 'l' },
          realReader([
            { action: 'read', subject: 'user' },
            {
              action: 'read',
              subject: 'user',
              fields: ['data.secret'],
              inverted: true,
            },
          ]),
        ),
      ).toEqual({ data: [{ id: 1 }], label: 'l' });
    }),
  );

  it(
    'shows a field-limited reader no items of an unmarked page until it is marked',
    covers('ACCESS-SEC-032', () => {
      const firstNames = realReader([
        { action: 'read', subject: 'user', fields: ['firstName'] },
      ]);

      expect(projectAccessFields(aPage(), firstNames)).toEqual({});
      expect(projectAccessFields(markPage(aPage()), firstNames)).toEqual({
        ...aPage(),
        data: [{ firstName: 'J' }, { firstName: 'K' }],
      });
    }),
  );

  it(
    'checks numeric keys without them by the real rules, as write checks do',
    covers('ACCESS-SEC-021', () => {
      expect(
        projectAccessFields(
          { items: { 0: { secret: 's', ok: 1 }, 7: { secret: 't', ok: 2 } } },
          READER,
        ),
      ).toEqual({ items: { 0: { ok: 1 }, 7: { ok: 2 } } });
    }),
  );

  it(
    'blanks a getter on a kept instance, by the real rules',
    covers('ACCESS-SEC-031', () => {
      class Person {
        name = 'n';
        get ssn() {
          return '1';
        }
      }

      const projected = projectAccessFields(new Person(), READER);

      expect(projected).toBeInstanceOf(Person);
      expect(projected).toHaveProperty('name', 'n');
      expect(projected).toHaveProperty('ssn', undefined);
    }),
  );

  it(
    'keeps only allowed leaf paths',
    covers('ACCESS-SEC-029', () => {
      expect(
        projectAccessFields(
          { id: 1, password: 'p', profile: { ssn: 's', city: 'c' } },
          only('id', 'profile.city'),
        ),
      ).toEqual({ id: 1, profile: { city: 'c' } });
    }),
  );

  it(
    'drops an object none of whose fields are allowed',
    covers('ACCESS-SEC-029', () => {
      expect(
        projectAccessFields({ id: 1, profile: { ssn: 's' } }, only('id')),
      ).toEqual({ id: 1 });
    }),
  );

  // toEqual ignores keys holding undefined; a dropped field must be gone.
  it(
    'drops an array none of whose items keep a field',
    covers('ACCESS-SEC-029', () => {
      expect(
        projectAccessFields(
          { id: 1, items: [{ cost: 2 }] },
          only('id', 'items.amount'),
        ),
      ).toStrictEqual({ id: 1 });
    }),
  );

  it('drops an empty array that is not allowed', () => {
    expect(projectAccessFields({ id: 1, tags: [] }, only('id'))).toStrictEqual({
      id: 1,
    });
  });

  it('keeps an empty array that is allowed', () => {
    expect(projectAccessFields({ tags: [] }, only('tags'))).toStrictEqual({
      tags: [],
    });
  });

  it(
    'defines kept fields as ordinary writable properties',
    covers('ACCESS-SEC-029', () => {
      expect(
        Object.getOwnPropertyDescriptors(
          projectAccessFields({ id: 1 }, only('id')),
        ),
      ).toEqual({
        id: { value: 1, writable: true, enumerable: true, configurable: true },
      });
    }),
  );

  it(
    'filters every item of an array',
    covers('ACCESS-SEC-029', () => {
      expect(
        projectAccessFields(
          [
            { id: 1, secret: 'a' },
            { id: 2, secret: 'b' },
          ],
          only('id'),
        ),
      ).toEqual([{ id: 1 }, { id: 2 }]);
    }),
  );

  it(
    'filters the items of a page, keeping the page itself',
    covers('ACCESS-SEC-032', () => {
      expect(
        projectAccessFields(
          markPage({
            data: [{ id: 1, password: 'p' }],
            limit: 10,
            count: 1,
            total: 1,
            page: 1,
            pageCount: 1,
          }),
          only('id'),
        ),
      ).toEqual({
        data: [{ id: 1 }],
        limit: 10,
        count: 1,
        total: 1,
        page: 1,
        pageCount: 1,
      });
    }),
  );

  it('sends only the item fields allowed under data of an unmarked data list', () => {
    expect(
      projectAccessFields({ data: [{ id: 1, secret: 's' }] }, only('data.id')),
    ).toEqual({ data: [{ id: 1 }] });
  });

  it('filters nested arrays of objects by path without positions', () => {
    expect(
      projectAccessFields(
        {
          items: [
            { amount: 1, cost: 2 },
            { amount: 3, cost: 4 },
          ],
        },
        only('items.amount'),
      ),
    ).toEqual({ items: [{ amount: 1 }, { amount: 3 }] });
  });

  it(
    'sends what toJSON gives in place of the instance, nested or not',
    covers('ACCESS-SEC-031', () => {
      class Money {
        secret = 's';
        toJSON() {
          return '12.50';
        }
      }
      class User {
        constructor(
          public id = 1,
          public password = 'p',
          public balance = new Money(),
        ) {}
      }

      expect(projectAccessFields(new User(), only('id', 'balance'))).toEqual({
        id: 1,
        balance: '12.50',
      });
      expect(projectAccessFields(new Money(), () => true)).toEqual('12.50');
    }),
  );

  it(
    'filters what toJSON sends, not the instance own properties',
    covers('ACCESS-SEC-029', () => {
      class Person {
        constructor(
          private readonly first = 'Ada',
          private readonly last = 'Lovelace',
        ) {}
        toJSON() {
          return { name: `${this.first} ${this.last}`, initials: 'AL' };
        }
      }

      expect(projectAccessFields(new Person(), only('name'))).toEqual({
        name: 'Ada Lovelace',
      });
    }),
  );

  it(
    'projects an instance with toJSON into a plain object, so its toJSON cannot send the fields again',
    covers('ACCESS-SEC-031', () => {
      class Payslip {
        readonly #salary = 1234500;
        constructor(public name = 'Ada') {}
        toJSON() {
          return { name: this.name, salary: this.#salary };
        }
      }

      const projected = projectAccessFields(new Payslip(), only('name'));

      expect(Object.getPrototypeOf(projected)).toBe(Object.prototype);
      expect(JSON.stringify(projected)).toEqual('{"name":"Ada"}');
    }),
  );

  it('filters arrays nested in arrays', () => {
    expect(
      projectAccessFields(
        { matrix: [[{ secret: 1, ok: 2 }], [{ ok: 3 }]] },
        only('matrix.ok'),
      ),
    ).toEqual({ matrix: [[{ ok: 2 }], [{ ok: 3 }]] });
  });

  it(
    'checks numeric keys without them, as write checks do',
    covers('ACCESS-SEC-021', () => {
      expect(
        projectAccessFields(
          { scores: { '0': { secret: 1, ok: 2 } } },
          only('scores.ok'),
        ),
      ).toEqual({ scores: { '0': { ok: 2 } } });
    }),
  );

  // With the filter's own check, where CASL reads an empty path as none.
  it('hides a numeric top-level key from a caller limited to named fields', () => {
    const ability = createAccessAbility([
      { action: 'read', subject: 'user', fields: ['id'] },
    ]);

    expect(
      projectAccessFields({ id: 1, '0': 'secret' }, (path) =>
        canReadAccessField(ability, { resource: 'user' }, path),
      ),
    ).toStrictEqual({ id: 1 });
  });

  it(
    'keeps a __proto__ key as plain data',
    covers('ACCESS-SEC-029', () => {
      const projected = projectAccessFields(
        JSON.parse('{"__proto__":{"polluted":true},"id":1}'),
        only('id', '__proto__.polluted'),
      );

      expect(Object.getPrototypeOf(projected)).toBe(Object.prototype);
      expect(Object.keys(projected ?? {})).toEqual(['__proto__', 'id']);
    }),
  );

  it(
    'keeps a class instance prototype, so a later serializer recognises it',
    covers('ACCESS-SEC-031', () => {
      class UserDto {
        constructor(
          public id = 1,
          public password = 'p',
        ) {}
      }

      const projected = projectAccessFields(
        new UserDto(),
        only('id', 'password'),
      );

      expect(projected).toBeInstanceOf(UserDto);
      expect(projected).toEqual(new UserDto());
    }),
  );

  it(
    'blanks every member an instance’s class gives it, whatever the caller may read',
    covers('ACCESS-SEC-031', () => {
      const TAG = Symbol('tag');
      const ran = vi.fn();

      class Person {
        get inherited() {
          return ran();
        }
      }
      class Employee extends Person {
        readonly #badge = 'b';
        firstName = 'John';
        get badge() {
          return ran(this.#badge);
        }
        greet() {
          return ran();
        }
        get [TAG]() {
          return ran();
        }
        override toString() {
          return `badge ${this.#badge}`;
        }
      }
      Object.defineProperty(Employee.prototype, 'role', { value: 'admin' });

      const projected = projectAccessFields(new Employee(), () => true);

      expect(projected).toBeInstanceOf(Employee);
      expect(projected).toEqual({ firstName: 'John' });
      for (const key of ['inherited', 'badge', 'greet', TAG, 'role']) {
        expect(Reflect.get(Object(projected), key)).toBeUndefined();
      }
      expect(String(projected)).toEqual('[object Object]');
      expect(ran).not.toHaveBeenCalled();
    }),
  );

  it(
    'keeps the own fields and the class of each instance apart',
    covers('ACCESS-SEC-031', () => {
      class Row {
        constructor(public id: number) {}
        get twice() {
          return this.id * 2;
        }
      }

      const projected = projectAccessFields(
        [new Row(1), new Row(2)],
        () => true,
      );

      expect(projected).toEqual([{ id: 1 }, { id: 2 }]);
      // The class itself is untouched.
      expect(new Row(3).twice).toEqual(6);
    }),
  );

  it(
    'blanks a nested instance with no own fields',
    covers('ACCESS-SEC-031', () => {
      class Profile {
        readonly #ssn = 'secret-ssn';
        get ssn() {
          return this.#ssn;
        }
        // A tag of its own does not make it a built-in.
        get [Symbol.toStringTag]() {
          return 'Profile';
        }
      }

      const profile: unknown = Reflect.get(
        Object(projectAccessFields({ profile: new Profile() }, () => true)),
        'profile',
      );

      expect(profile).toBeInstanceOf(Profile);
      expect(Reflect.get(Object(profile), 'ssn')).toBeUndefined();
    }),
  );

  it(
    'never sends a function an instance holds as a field',
    covers('ACCESS-SEC-031', () => {
      class Employee {
        id = 1;
        profile = () => ({ ssn: '1' });
        // The function is what toJSON gives.
        contact = { toJSON: () => this.profile };
      }

      expect(
        Object.keys(Object(projectAccessFields(new Employee(), () => true))),
      ).toEqual(['id']);
      expect(
        projectAccessFields(
          () => 'text',
          () => true,
        ),
      ).toBeUndefined();
      expect(
        projectAccessFields(new Employee().contact, () => true),
      ).toBeUndefined();
    }),
  );

  // A class serializer sends a Map as an object and a Set as a list.
  it.for([
    {
      name: 'a Map under a field',
      value: () => ({
        id: 1,
        meta: new Map(Object.entries({ ssn: '1', a: 2 })),
      }),
      kept: { id: 1, meta: new Map([['a', 2]]) },
    },
    {
      name: 'a Map with nothing left',
      value: () => ({ id: 1, meta: new Map([['ssn', '1']]) }),
      kept: { id: 1 },
    },
    {
      name: 'the records in a Set',
      value: () => ({ id: 1, meta: new Set([{ ssn: '1', a: 2 }]) }),
      kept: { id: 1, meta: new Set([{ a: 2 }]) },
    },
    {
      name: 'a record in a Map in a Set',
      value: () => ({ meta: new Set([new Map([['b', { ssn: '1', a: 2 }]])]) }),
      kept: { meta: new Set([new Map([['b', { a: 2 }]])]) },
    },
    {
      name: 'a Map that is the response',
      value: () => new Map(Object.entries({ ssn: '1', a: 2 })),
      kept: new Map([['a', 2]]),
    },
    {
      name: 'a Set that is the response',
      value: () => new Set([{ ssn: '1', a: 2 }, { ssn: '3' }]),
      // As in an array: an item with nothing left is an empty record.
      kept: new Set([{ a: 2 }, {}]),
    },
    {
      name: 'an empty Map and Set',
      value: () => ({ meta: new Map(), tags: new Set() }),
      kept: { meta: new Map(), tags: new Set() },
    },
    {
      name: 'an empty key of a Map',
      value: () => new Map(Object.entries({ '': 1, a: 2 })),
      kept: new Map([['a', 2]]),
    },
    {
      name: 'the items of a marked page’s Set',
      value: () => markPage({ data: new Set([{ ssn: '1', a: 2 }]), total: 1 }),
      kept: { data: new Set([{ a: 2 }]), total: 1 },
    },
    {
      name: 'the items of an unmarked data Set',
      value: () => ({ data: new Set([{ ssn: '1', a: 2 }]) }),
      kept: { data: new Set([{ a: 2 }]) },
    },
    {
      name: 'the items of a data list in a Map',
      value: () => new Map([['data', [{ ssn: '1', a: 2 }]]]),
      kept: new Map([['data', [{ a: 2 }]]]),
    },
  ])('filters $name', ({ value, kept }, ctx) =>
    covers(['ACCESS-SEC-031', 'ACCESS-SEC-032'], (_ctx: unknown) => {
      expect(
        filtered(value(), [
          { action: 'read', subject: 'user' },
          {
            action: 'read',
            subject: 'user',
            fields: ['ssn', 'meta.ssn', 'meta.b.ssn'],
            inverted: true,
          },
        ]),
      ).toStrictEqual(kept);
    })(ctx),
  );

  it('drops a nested instance with no own fields that is not allowed', () => {
    expect(
      projectAccessFields({ id: 1, tags: new Map() }, only('id')),
    ).toStrictEqual({ id: 1 });
  });

  it('filters the class instances of a page', () => {
    class Row {
      constructor(
        public id = 1,
        public secret = 's',
      ) {}
    }

    const page = projectAccessFields(
      markPage({
        data: [new Row()],
        count: 1,
        total: 1,
        page: 1,
        pageCount: 1,
      }),
      only('id'),
    );

    expect(page).toEqual({
      data: [{ id: 1 }],
      count: 1,
      total: 1,
      page: 1,
      pageCount: 1,
    });
  });

  it(
    'keeps a leaf value as it is, dates included',
    covers('ACCESS-SEC-031', () => {
      const born = new Date(0);

      expect(projectAccessFields({ born }, only('born'))).toEqual({ born });
    }),
  );

  // A value with no fields can't be filtered: it shows whole or not at all.
  it(
    'shows a value with no fields to a caller who may read the resource',
    covers('ACCESS-SEC-030', () => {
      expect(projectAccessFields('text', () => true)).toEqual('text');
      expect(projectAccessFields(null, () => true)).toBeNull();
    }),
  );

  it(
    'hides a value with no fields from a caller who may not',
    covers('ACCESS-SEC-030', () => {
      expect(projectAccessFields('text', only())).toBeUndefined();
      expect(projectAccessFields(['a', 'b'], only())).toEqual([]);
    }),
  );

  it(
    'shows a value with no fields only to a reader of the whole resource, by the real rules',
    covers('ACCESS-SEC-030', () => {
      const readerOf =
        (rules: Parameters<typeof createAccessAbility>[0]) => (path: string) =>
          canReadAccessField(
            createAccessAbility(rules),
            { resource: 'user' },
            path,
          );
      const someFields = readerOf([
        { action: 'read', subject: 'user', fields: ['name'] },
      ]);
      const whole = readerOf([{ action: 'read', subject: 'user' }]);

      expect(projectAccessFields('text', someFields)).toBeUndefined();
      expect(projectAccessFields(['a', 'b'], someFields)).toEqual([]);
      expect(projectAccessFields('text', whole)).toEqual('text');
    }),
  );

  it(
    'drops an empty key at any depth, whatever the rules',
    covers('ACCESS-SEC-048', () => {
      const whole = (path: string) =>
        canReadAccessField(
          createAccessAbility([{ action: 'read', subject: 'user' }]),
          { resource: 'user' },
          path,
        );

      expect(
        projectAccessFields(
          { '': 's', name: 'n', nested: { '': 1, x: 2 } },
          whole,
        ),
      ).toEqual({ name: 'n', nested: { x: 2 } });
    }),
  );

  it('hides what toJSON turns into a value with no fields', () => {
    expect(
      projectAccessFields({ secret: 's', toJSON: () => 'serialized' }, only()),
    ).toBeUndefined();
  });

  it(
    'filters the fields of a page wrapper other than its counters',
    covers('ACCESS-SEC-032', () => {
      expect(
        projectAccessFields(
          markPage({
            data: [{ id: 1, secret: 's' }],
            count: 1,
            total: 1,
            page: 1,
            pageCount: 1,
            limit: 10,
            secret: 'wrapper',
          }),
          only('id'),
        ),
      ).toStrictEqual({
        data: [{ id: 1 }],
        count: 1,
        total: 1,
        page: 1,
        pageCount: 1,
        limit: 10,
      });
    }),
  );

  it(
    'keeps only the named counters of a page wrapper, whatever else is a number',
    covers('ACCESS-SEC-032', () => {
      expect(
        projectAccessFields(
          markPage({
            data: [],
            count: 0,
            total: 0,
            page: 1,
            pageCount: 0,
            secret: 42,
            meta: 'shown',
          }),
          only('meta'),
        ),
      ).toStrictEqual({
        meta: 'shown',
        count: 0,
        total: 0,
        page: 1,
        pageCount: 0,
        data: [],
      });
    }),
  );

  it('filters the counters of an unmarked data list like any other field', () => {
    expect(
      projectAccessFields(
        {
          data: [{ id: 1, secret: 's' }],
          count: 'one',
          total: 1,
          page: 1,
          pageCount: 1,
        },
        only('data.id'),
      ),
    ).toStrictEqual({ data: [{ id: 1 }] });
  });
});
