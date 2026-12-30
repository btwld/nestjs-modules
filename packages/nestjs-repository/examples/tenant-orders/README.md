# Tenant orders

The smallest multi-tenant setup: every order belongs to a tenant, and a
caller reads and writes only their own tenant's orders.

- [`tenant.row-scope.ts`](./tenant.row-scope.ts): the row scope, the
  interceptor that puts the signed-in user's tenant on each request's `ctx`,
  and a guard that refuses a caller with no tenant before their body is checked.
- [`app.module.ts`](./app.module.ts): registers the entity as scoped.
- [`orders.module.ts`](./orders.module.ts): a service that passes `ctx` to
  every repository call, and changes an order in a transaction. The controller
  takes only an order number from the body.
- [`orders.e2e-spec.ts`](./orders.e2e-spec.ts): another tenant sees nothing,
  can't change an order it knows the id of (`404`), and a request with no
  tenant is refused (`403`).

The spec signs users in with a test header. In your application,
authentication sets `request.user`.
