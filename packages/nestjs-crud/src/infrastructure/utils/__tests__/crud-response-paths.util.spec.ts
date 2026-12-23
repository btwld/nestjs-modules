import { z } from 'zod';

import { withNamedComponent } from '@concepta/nestjs-core';

import { crudResponsePaths } from '../crud-response-paths.util.js';

describe(crudResponsePaths.name, () => {
  it('lists the fields of an object schema', () => {
    expect(
      crudResponsePaths(z.object({ id: z.string(), total: z.number() })),
    ).toEqual(['id', 'total']);
  });

  it('lists nested objects and array items by path, without positions', () => {
    expect(
      crudResponsePaths(
        z.object({
          id: z.string(),
          profile: z.object({ city: z.string() }).nullable().optional(),
          lines: z.array(z.object({ sku: z.string() })).optional(),
          tags: z.array(z.string()),
          seen: z.union([z.date(), z.string()]).nullable(),
        }),
      ),
    ).toEqual([
      'id',
      'profile',
      'profile.city',
      'lines',
      'lines.sku',
      'tags',
      'seen',
    ]);
  });

  it('follows a named component', () => {
    const line = withNamedComponent(
      z.object({ sku: z.string() }),
      'ResponsePathsSpecLine',
    );

    expect(
      crudResponsePaths(z.object({ id: z.string(), lines: z.array(line) })),
    ).toEqual(['id', 'lines', 'lines.sku']);
  });

  it('describes the items of an array schema', () => {
    expect(crudResponsePaths(z.array(z.object({ id: z.string() })))).toEqual([
      'id',
    ]);
  });

  it('keeps a field whose own value is transformed, as a leaf', () => {
    expect(
      crudResponsePaths(
        z.object({ id: z.string(), total: z.number().transform(String) }),
      ),
    ).toEqual(['id', 'total']);
  });

  it.for([
    {
      name: 'a schema transforming the record',
      schema: z
        .object({ id: z.string(), amount: z.number() })
        .transform(({ amount, ...rest }) => ({ ...rest, total: amount })),
    },
    {
      name: 'an object passing unknown keys through',
      schema: z.looseObject({ id: z.string() }),
    },
    {
      name: 'a nested object passing unknown keys through',
      schema: z.object({ id: z.string(), meta: z.looseObject({}) }),
    },
    { name: 'a record', schema: z.record(z.string(), z.string()) },
    { name: 'a value with no fields', schema: z.string() },
    { name: 'a list of values with no fields', schema: z.array(z.string()) },
    { name: 'any value', schema: z.any() },
  ])('describes nothing for $name', ({ schema }) => {
    expect(crudResponsePaths(schema)).toBeUndefined();
  });

  it('describes nothing without a schema', () => {
    expect(crudResponsePaths(undefined)).toBeUndefined();
  });
});
