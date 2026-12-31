# Product Catalog

A shop's products and their categories. Anyone may list and read them. Only
staff may change them.

- [`product.module.ts`](./product.module.ts) generates the product routes.
- [`category.controller.ts`](./category.controller.ts) writes the category
  routes by hand, over the same resolver.
- [`product.schemas.ts`](./product.schemas.ts) says what a request may set and
  what a response may hold.
- [`catalog.policy.ts`](./catalog.policy.ts) decides which requests run.

## What to look at

- **`cost` is private in three places.** The response schema leaves it out, so
  no route sends it. `CrudExclude` keeps lists and reads from fetching it. The
  request policy refuses a customer who filters, sorts or searches by it, which
  would tell them its value.
- **Deleted products are hidden, not removed.** `includeDeleted=1` would show
  them, so the policy refuses it to customers too.
- **An update must name a version.** Without `If-Match`, it is refused. With one
  that someone else's save has passed, it is a conflict.
- **A batch holds 100 products at most.**

## Run it

```sh
pnpm test:e2e packages/nestjs-crud/examples/product-catalog
```
