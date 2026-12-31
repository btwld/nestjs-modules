# What a response may hold

On a checked route, the module removes every field the caller may not read. It
does so with `AccessControlFilter`, an application-wide interceptor.

- **A route with no grant is not filtered** (ACCESS-SEC-033).
- **Records, arrays and nested objects are filtered** as they go over the wire,
  after `toJSON`. An object or array left with nothing is dropped
  (ACCESS-SEC-029).
- **A string, number or `StreamableFile` is sent only to a caller who may read
  the whole resource,** since it has no fields to check (ACCESS-SEC-030).
  Return any stream in a `StreamableFile`: the content of a bare one isn't
  sent.
- **The filter passes on no getter or method of a class,** not even for a
  caller who may read everything. With an application-wide
  [serializer](#serializers), never put `@Expose()` on one. Compute the field
  in the handler, or in a `@Transform` on an ordinary field, which sees only
  what the caller may read (ACCESS-SEC-031).
- **A class instance** with `toJSON` is replaced by what that gives, except a
  `Date`. A `@Transform` on a `Decimal` therefore gets a string: format it in
  the handler. An instance without `toJSON` stays one. A `Map` is filtered
  like an object, a `Set` like an array (ACCESS-SEC-031).
- **To return just the id** to a caller who may create but not read, allow
  `read` on `fields: ['id']`. That also lets them through read routes, where
  they see only ids.

## Pages

**A list inside an object must go through `markPage`,** with the items in
`data`. A plain array needs nothing.

```ts
import { markPage } from '@bitwild/nestjs-core';

export function toPage<T>(data: T[], total: number) {
  return markPage({ data, total });
}
```

Each item is then filtered as a record of its own, and the counters (`count`,
`total`, `page`, `pageCount`, `limit`) are kept (ACCESS-SEC-032).

- **Never wrap a list or a record under another name,** such as `{ items }` or
  `{ invoice }`. The object is one ordinary record, whose fields are named
  `items.internalNotes`, so a deny on `internalNotes` doesn't reach them, and
  the field is sent.
- **Without the mark, `data` is safe but not complete.** A deny on
  `internalNotes` still hides it, but a caller allowed only some fields gets
  nothing, unless the allow names them as `data.<field>`.
- **A copy of a marked page isn't marked.** A serializer or a cache on the
  route or controller can hand the filter a copy, which is then filtered as if
  it had no mark.
- Generated CRUD lists are marked already.

A total can give away what the list hides. Count only the records the caller
may read.

## Serializers

Register `ClassSerializerInterceptor` in the **root module's `providers`**, as
an `APP_INTERCEPTOR` that isn't request-scoped. It then runs after the filter,
and rules name the class's own properties.

- **Where it would run before the filter application-wide, it stops startup:**
  in a module imported after `AccessControlModule`, request-scoped, or through
  `app.useGlobalInterceptors()`. One added after `app.init()` isn't caught.
- **On a route or controller,** it runs before the filter, so rules must name
  the serialized fields (ACCESS-SEC-035). It also copies a [page](#pages), so
  callers allowed only some fields get nothing of it.
- **A serializer of another class isn't caught.** If a module imported after
  `AccessControlModule` registers it, rules must name what it produces
  (ACCESS-OPT-006).

## Caches

**Put a response cache on the route,** with `@UseInterceptors`. It then stores
the whole response, and each caller's copy is filtered. A cached
[page](#pages) may lose its mark.

An application-wide cache that runs before the filter sends the first caller's
view to everyone. It does so in the root module's `providers`, and in a module
that is imported before `AccessControlModule`, or that any earlier import also
reaches: a module is registered where it is first imported.

## Replacing the filter

`appFilter` takes an interceptor of your own, or `false` for none. `forFeature`
never adds one (ACCESS-SEC-034). With `false`, every checked route sends every
field, and nothing refuses a wrongly placed serializer. Ask first.

<!-- reviewed: ACCESS-DEC-034 -->
<!-- explains: ACCESS-OPT-006, ACCESS-SEC-029, ACCESS-SEC-030,
     ACCESS-SEC-031, ACCESS-SEC-032, ACCESS-SEC-033, ACCESS-SEC-034,
     ACCESS-SEC-035 -->
