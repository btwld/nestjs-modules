import { Ability } from '@casl/ability';
import { permittedFieldsOf } from '@casl/ability/extra';

import { type PlainLiteralObject } from '@nestjs/common';

import {
  ActionEnum,
  type Actor,
  type AuthorityDecision,
  type AuthorityInterface,
  type AuthorityRequestInterface,
  type AuthorityRuleGapInterface,
  type AuthorityRuleInterface,
  authorityGateOf,
  authorityRuleGaps,
  authorityRuleProblems,
} from '@concepta/nestjs-core';

import { CaslAuthorityRulesInvalidException } from './exceptions/casl-authority-rules-invalid.exception.js';
import { type CaslAuthorityOptionsInterface } from './interfaces/casl-authority-options.interface.js';
import { type CaslAuthorityRulesInterface } from './interfaces/casl-authority-rules.interface.js';
import { type RulesSnapshot } from './interfaces/rules-snapshot.interface.js';

type CaslAuthorityAbility = RulesSnapshot['ability'];

/** The actions a repository asks without columns. */
const COLUMNLESS_ACTIONS: ReadonlySet<string> = new Set([
  ActionEnum.DELETE,
  ActionEnum.SOFT_DELETE,
  ActionEnum.RESTORE,
]);

/**
 * A problem for each rule in `rules` naming `fields` on an action asked
 * without columns: CASL counts a field-scoped allow on a check with no field
 * and skips a field-scoped deny, so the rule would allow the whole action, or
 * deny none of it.
 */
function columnlessFieldProblems(rules: unknown, source: string): string[] {
  if (!Array.isArray(rules)) {
    return [];
  }
  return rules.flatMap((rule: unknown, index) => {
    if (typeof rule !== 'object' || rule === null) {
      return [];
    }
    if (Reflect.get(rule, 'fields') === undefined) {
      return [];
    }
    const action: unknown = Reflect.get(rule, 'action');
    const actions: unknown[] = Array.isArray(action) ? action : [action];
    return actions
      .filter(
        (name): name is string =>
          typeof name === 'string' && COLUMNLESS_ACTIONS.has(name),
      )
      .map(
        (name) =>
          `${source} rule ${index}: action "${name}" asks no columns, so fields would allow all of it or deny none of it; leave fields out`,
      );
  });
}

/**
 * The gate of a refusal of `action` on `subject`, or of one of its columns,
 * read from the rules as written: CASL keeps each as its `origin`.
 */
function gateOf(
  ability: CaslAuthorityAbility,
  action: string,
  subject: string,
  column?: string,
): string | undefined {
  return authorityGateOf(
    ability.rulesFor(action, subject, column).map((rule) => rule.origin),
  );
}

/**
 * An authority answering from rules (`AuthorityRuleInterface`), which
 * `rules` supplies for each actor, decided by CASL.
 *
 * - A deny always wins, whatever order the rules come in.
 * - A rule naming `fields` covers those columns only, by exact name; one
 *   naming none covers every column. `delete`, `softDelete` and `restore`
 *   ask no columns, so a rule naming `fields` on one of them is a problem.
 * - Rules are checked before use (`ruleProblems`): rules with a problem
 *   refuse the call, as does every other call on the same ctx for that
 *   actor. A rule may
 *   name only an entity this authority governs, which each repository it
 *   is attached to tells it at startup with its columns, or a subject in
 *   `options.subjects`; only one of the seven actions a repository asks, or a
 *   verb in `options.actions`; and only fields that are a column of every
 *   governed entity the rule names. A misspelled deny would otherwise deny
 *   nothing.
 * - When every deny that refuses the call is `pending`, the first one's
 *   gate is reported as the refusal's `gate`. A deny naming columns narrows
 *   them instead; when every deny refusing a column is pending, its gate is
 *   reported in the decision's `gates`. A deny that isn't pending is final.
 */
export class CaslAuthority implements AuthorityInterface {
  /**
   * One snapshot of the rules per ctx and actor, with the ability built from
   * them, so every check in a call reads the same rules.
   */
  private readonly snapshots = new WeakMap<
    object,
    Map<string, Promise<RulesSnapshot>>
  >();

  /** The entities it was attached to at startup, with their columns. */
  private readonly governed = new Map<string, readonly string[]>();

  constructor(
    private readonly rules: CaslAuthorityRulesInterface,
    private readonly options: CaslAuthorityOptionsInterface = {},
  ) {}

  govern(subject: string, columns: readonly string[]): void {
    this.governed.set(subject, [...columns]);
  }

  /** An entity it was attached to, or one of the subjects it was given. */
  governs(subject: string): boolean {
    return (
      this.governed.has(subject) ||
      (this.options.subjects ?? []).includes(subject)
    );
  }

  /**
   * Every problem with `rules` as this authority would find it: those
   * `authorityRuleProblems` lists, and any subject that is neither an entity
   * it governs nor one of `subjects`, action that is neither one of the seven
   * nor one of `actions`, field that isn't a column of each governed
   * entity a rule names, or `fields` on `delete`, `softDelete` or `restore`,
   * which ask no columns. Check stored rules with it before saving them.
   */
  ruleProblems(rules: unknown, source = 'rules'): string[] {
    return [
      ...authorityRuleProblems(rules, source, {
        ...this.names(),
        fields: this.governed,
      }),
      ...columnlessFieldProblems(rules, source),
    ];
  }

  /**
   * Every action on every subject it knows, the same names `ruleProblems`
   * accepts, that no rule in `rules` decides as a whole (`authorityRuleGaps`).
   * Pass every rule the application stores, for every actor, once
   * `ruleProblems` finds none; startup has to have attached every
   * repository first. A report for a review or an admin screen.
   */
  ruleGaps(
    rules: readonly AuthorityRuleInterface<string>[],
  ): AuthorityRuleGapInterface[] {
    return authorityRuleGaps(rules, this.names());
  }

  /** The subjects and actions its rules may name. */
  private names(): { subjects: string[]; actions: string[] } {
    return {
      subjects: [...this.governed.keys(), ...(this.options.subjects ?? [])],
      actions: [...Object.values(ActionEnum), ...(this.options.actions ?? [])],
    };
  }

  async decide(
    ctx: PlainLiteralObject,
    { actor, subject, action, columns }: AuthorityRequestInterface,
  ): Promise<AuthorityDecision> {
    const { ability } = await this.snapshotFor(ctx, actor);

    if (!ability.can(action, subject)) {
      // With no field, CASL gives the rules of the whole subject only.
      const gate = gateOf(ability, action, subject);
      return gate === undefined
        ? { effect: 'refuse' }
        : { effect: 'refuse', gate };
    }

    const permitted = new Set(
      permittedFieldsOf(ability, action, subject, {
        fieldsFrom: (rule) => rule.fields ?? [...columns],
      }),
    );
    if (columns.every((column) => permitted.has(column))) {
      return { effect: 'allow' };
    }

    // A column is left out by a deny naming it, or by no allow covering it;
    // only the first can be pending.
    const gates = Object.fromEntries(
      columns
        .filter((column) => !permitted.has(column))
        .flatMap((column) => {
          const gate = gateOf(ability, action, subject, column);
          return gate === undefined ? [] : [[column, gate]];
        }),
    );

    return {
      effect: 'allow',
      columns: columns.filter((column) => permitted.has(column)),
      ...(Object.keys(gates).length ? { gates } : {}),
    };
  }

  /**
   * The rules it decides `actor` by on `ctx`, denies last, the same ones
   * every check on that ctx reads: for a UI to show what the actor may do.
   * Copies, so changing them changes no check.
   */
  async rulesFor(
    ctx: PlainLiteralObject,
    actor: Actor,
  ): Promise<AuthorityRuleInterface<string>[]> {
    const { rules } = await this.snapshotFor(ctx, actor);

    return rules.map((rule) => ({
      ...rule,
      action: Array.isArray(rule.action) ? [...rule.action] : rule.action,
      subject: Array.isArray(rule.subject) ? [...rule.subject] : rule.subject,
      ...(rule.fields ? { fields: [...rule.fields] } : {}),
    }));
  }

  private snapshotFor(
    ctx: PlainLiteralObject,
    actor: Actor,
  ): Promise<RulesSnapshot> {
    const byActor =
      this.snapshots.get(ctx) ?? new Map<string, Promise<RulesSnapshot>>();
    this.snapshots.set(ctx, byActor);

    const key = JSON.stringify(actor);
    let snapshot = byActor.get(key);
    if (!snapshot) {
      snapshot = this.createSnapshot(ctx, actor);
      byActor.set(key, snapshot);
    }
    return snapshot;
  }

  private async createSnapshot(
    ctx: PlainLiteralObject,
    actor: Actor,
  ): Promise<RulesSnapshot> {
    const given = await this.rules.rulesFor(ctx, actor);
    const problems = this.ruleProblems(given, 'rules source');
    if (problems.length > 0) {
      throw new CaslAuthorityRulesInvalidException(problems);
    }

    // CASL lets the last matching rule decide, so every deny goes last.
    const rules = [
      ...given.filter((rule) => !rule.inverted),
      ...given.filter((rule) => rule.inverted),
    ];

    // CASL needs a field matcher for rules that name columns, although
    // columns are only ever read from the rules, never matched.
    return {
      rules,
      ability: new Ability<[string, string]>(rules, {
        fieldMatcher: (fields) => (field) => fields.includes(field),
      }),
    };
  }
}
