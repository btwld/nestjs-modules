# What a refusal asks for

## A 403, `ACCESS_REFUSED_ERROR`

The response says only `Not allowed to <action> <resource>`. Why is in the
exception's `context.refusal`, for your logs (ACCESS-SEC-023).
`ACCESS_REFUSALS` lists the values (ACCESS-FEAT-026):

| `refusal` | What to look at |
| --- | --- |
| `no-actor` | Nobody is acting. Is the caller signed in? Does authentication run before the check? Does the resolver find the user? |
| `no-grant` | No rule allows it. Compare the rule's `action` and `subject` with the decorator's: a typo in either is silent. If they are right, the role isn't meant to |
| `denied` | A deny refuses it, from any of the caller's roles |
| `field` | A field in the body or query is refused. `context.fields` names it |
| `access-query` | The route's access query service said no |
| `authority` | The shared authority refused the route. The grants can't change that |

- **With nobody acting,** a checked route and `assert` refuse with `no-actor`,
  `can` answers `false`, and `effectiveRules` is empty (ACCESS-SEC-002).
- **`gate`** names the decision a refusal waits on. It is there only when every
  deny that refused is `pending` and an allow covers what was refused
  (ACCESS-SEC-025).
- **The context names the actor by who they are only,** whatever else your
  resolver added, so it is safe to log (ACCESS-SEC-024).
- **Don't widen a rule to make a 403 go away.** Ask whether the caller should be
  allowed.

## A 500

| `errorCode` | Cause |
| --- | --- |
| `ACCESS_RULES_INVALID_ERROR` | The rules can't be used. The response says only "Access rules are invalid". The problems are in the exception's context (ACCESS-SEC-018) |
| `ACCESS_CONTROL_ERROR` | The module is used wrongly: a route with an access query service but no grant, or `assertFields` where no route checked the call |
| `CASL_AUTHORITY_RULES_INVALID_ERROR` | The shared authority's own rules can't be used |

Every exception here extends `AccessControlException`, except the last, which is
the repository's, so one `catch` handles them (ACCESS-FEAT-027). Its default
fault is `internal`. The module's own throws of it are `usage`: a mistake in
your code (ACCESS-INV-005).

## Startup stops

| It says | Do |
| --- | --- |
| `[requireAcl] POST /invoices: No access-control grant on this route` | Add the grant decorator. `@AccessControlNoGrant()` only if everyone may call it |
| `[requireWriteGrants] ...` | A route that writes is let in on `read`. Grant the write's own action |
| Access rules are invalid | It lists every problem: a key that isn't `role:<name>` or `system:<name>`, an unusable rule, or an `except` entry the authority governs |
| `@AccessControlGrant needs at least one grant` | Name the resource and action |
| `ClassSerializerInterceptor would run before the access control filter`, or `must not be request-scoped` | Move it, not request-scoped, to the root module's `providers`: [responses.md](responses.md) |

<!-- reviewed: ACCESS-DEC-020 -->
<!-- explains: ACCESS-FEAT-026, ACCESS-FEAT-027, ACCESS-INV-005,
     ACCESS-SEC-002, ACCESS-SEC-018, ACCESS-SEC-023, ACCESS-SEC-024,
     ACCESS-SEC-025 -->
