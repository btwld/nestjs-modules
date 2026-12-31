import { type AccessAbility } from '../interfaces/access-ability.type.js';
import { type AccessQueryInterface } from '../interfaces/access-query.interface.js';

/**
 * Whether the caller may read `path` of the resource a route let them act
 * on, whatever the route's action: a write's response shows what a read of
 * the same record would, so their `read` rules decide.
 *
 * The empty path is the resource as a whole, as a value with no fields
 * needs: only an allow naming no fields reads it. The rule engine reads
 * an empty field as no field at all, which an allow naming some fields
 * would match too.
 */
export function canReadAccessField(
  ability: AccessAbility,
  query: Pick<AccessQueryInterface, 'resource'>,
  path: string,
): boolean {
  if (path === '') {
    return (
      ability.can('read', query.resource) &&
      ability
        .rulesFor('read', query.resource)
        .some((rule) => !rule.inverted && !rule.fields?.length)
    );
  }

  return ability.can('read', query.resource, path);
}

/**
 * Whether a deny refuses the caller reading `path`, rather than no allow
 * covering it.
 */
export function isReadAccessFieldDenied(
  ability: AccessAbility,
  query: Pick<AccessQueryInterface, 'resource'>,
  path: string,
): boolean {
  return (
    ability.relevantRuleFor('read', query.resource, path)?.inverted === true
  );
}
