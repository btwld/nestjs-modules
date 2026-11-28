import { BadRequestException, type PlainLiteralObject } from '@nestjs/common';

import { isObject } from '@concepta/nestjs-core';
import { Where, type WhereClause } from '@concepta/nestjs-repository';

import { sanitizeForMessage } from '../utils/validation.js';

import {
  COND_OPERATOR_FACTORY,
  CondOperator,
  type SCondition,
  type SFieldOperator,
} from './crud-query.types.js';
import { COMPARISON_OPERATORS } from './crud-query.validator.js';

/**
 * Converts SCondition search trees (from ?s= JSON query param)
 * into canonical WhereClause AST nodes.
 *
 * It checks no entity column: field names are checked by the consumer.
 * A malformed search (a non-array `$and` or `$or`, an empty or unknown
 * operator, or a value of the wrong shape for its operator) is refused
 * with a 400.
 */
export class SConditionConverter {
  private constructor() {}

  /**
   * Convert an SCondition tree to a single WhereClause, or undefined if empty.
   */
  static convert<T extends PlainLiteralObject>(
    search: SCondition<T>,
  ): WhereClause | undefined {
    const clauses = this.toWhereClauses(search);
    if (clauses.length === 0) return undefined;
    if (clauses.length === 1) return clauses[0];
    return Where.and(...clauses);
  }

  /**
   * Convert SCondition search tree to WhereClause array.
   */
  private static toWhereClauses<T extends PlainLiteralObject>(
    search?: SCondition<T>,
  ): WhereClause[] {
    if (!search || !isObject(search) || Object.keys(search).length === 0) {
      return [];
    }

    const { $and, $or } = search;

    if ($and !== undefined && !Array.isArray($and)) {
      throw new BadRequestException('Invalid search: $and must be an array');
    }

    if ($or !== undefined && !Array.isArray($or)) {
      throw new BadRequestException('Invalid search: $or must be an array');
    }

    // $and stands alone: each branch is ANDed, and so are the branches
    if ($and !== undefined) {
      if (Object.keys(search).length > 1) {
        throw new BadRequestException(
          'Invalid search: $and cannot have other keys beside it',
        );
      }
      return this.branches($and);
    }

    // $or: each branch is ANDed, the branches ORed, and keys beside it ANDed
    if ($or !== undefined) {
      const fieldClauses = this.fieldConditions(search);
      const orBranches = this.branches($or);

      if (orBranches.length === 0) {
        return fieldClauses;
      }

      return [
        ...fieldClauses,
        orBranches.length === 1 ? orBranches[0] : Where.or(...orBranches),
      ];
    }

    // Simple field conditions
    return this.fieldConditions(search);
  }

  /**
   * One clause per non-empty branch, holding every key of that branch.
   */
  private static branches<T extends PlainLiteralObject>(
    branches: SCondition<T>[],
  ): WhereClause[] {
    const clauses: WhereClause[] = [];

    for (const branch of branches) {
      const branchClauses = this.toWhereClauses(branch);
      if (branchClauses.length === 1) {
        clauses.push(branchClauses[0]);
      } else if (branchClauses.length > 1) {
        clauses.push(Where.and(...branchClauses));
      }
    }

    return clauses;
  }

  /**
   * Build WhereClause array from entity field values, ignoring $and/$or keys.
   */
  private static fieldConditions<T extends PlainLiteralObject>(
    search: SCondition<T>,
  ): WhereClause[] {
    const clauses: WhereClause[] = [];

    for (const field of Object.keys(search)) {
      if (field === '$and' || field === '$or') continue;

      const value = search[field];

      if (value === null || value === undefined) {
        clauses.push(Where.isNull(field));
      } else if (typeof value !== 'object') {
        clauses.push(Where.eq(field, value));
      } else if (!Array.isArray(value)) {
        clauses.push(...this.fieldOperators(field, value));
      }
    }

    return clauses;
  }

  /**
   * Convert a field's SFieldOperator to WhereClause[].
   * Multiple operators on the same field produce an AND compound.
   */
  private static fieldOperators(
    field: string,
    operators: SFieldOperator,
  ): WhereClause[] {
    const conditions: WhereClause[] = [];

    for (const key of COMPARISON_OPERATORS) {
      if (key in operators) {
        conditions.push(this.mapCondOperator(field, key, operators[key]));
      }
    }

    // Handle nested $or — e.g. { $or: { $null: true, $eq: 1 } }
    if (operators.$or) {
      const orOperators = operators.$or;
      const orConditions: WhereClause[] = [];
      for (const key of COMPARISON_OPERATORS) {
        if (key in orOperators) {
          orConditions.push(this.mapCondOperator(field, key, orOperators[key]));
        }
      }
      if (orConditions.length === 1) {
        conditions.push(orConditions[0]);
      } else if (orConditions.length > 1) {
        if (conditions.length === 0) {
          return [Where.or(...orConditions)];
        }
        return [Where.and(...conditions, Where.or(...orConditions))];
      }
    }

    if (conditions.length === 0) {
      throw new BadRequestException('Empty filter operator object');
    }

    if (conditions.length === 1) {
      return [conditions[0]];
    }

    return [Where.and(...conditions)];
  }

  /**
   * Map a CondOperator ($-prefixed) to a WhereClause.
   * Validates array/pair inputs before delegating to the shared factory.
   */
  private static mapCondOperator(
    field: string,
    operator: CondOperator,
    value: unknown,
  ): WhereClause {
    if (
      (operator === CondOperator.IN || operator === CondOperator.NOT_IN) &&
      !Array.isArray(value)
    ) {
      throw new BadRequestException(
        `${sanitizeForMessage(operator)} requires array`,
      );
    }

    if (operator === CondOperator.BETWEEN) {
      if (!Array.isArray(value) || value.length !== 2) {
        throw new BadRequestException(
          'BETWEEN operator requires an array with two elements',
        );
      }
    }

    const factory = COND_OPERATOR_FACTORY[operator];

    if (!factory) {
      throw new BadRequestException(
        `Unknown filter operator '${sanitizeForMessage(operator)}'`,
      );
    }

    return factory(field, value);
  }
}
