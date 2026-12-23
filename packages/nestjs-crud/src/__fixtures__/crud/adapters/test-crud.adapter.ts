import { Injectable, PlainLiteralObject } from '@nestjs/common';

import {
  RepositoryFindOptions,
  RepositoryInterface,
  WhereClause,
} from '@concepta/nestjs-repository';

import { CrudAdapter } from '../../../infrastructure/adapters/crud.adapter.js';
import { CrudContextOptionsInterface } from '../../../infrastructure/interceptors/interfaces/crud-context-options.interface.js';
import { CrudContextInterface } from '../../../infrastructure/interceptors/interfaces/crud-context.interface.js';
import { CrudParsedQueryInterface } from '../../../infrastructure/request/interfaces/crud-parsed-query.interface.js';
import { CrudQueryOptionsInterface } from '../../../infrastructure/request/interfaces/crud-query-options.interface.js';

@Injectable()
export class TestCrudAdapter<
  T extends PlainLiteralObject,
> extends CrudAdapter<T> {
  constructor(repository: RepositoryInterface<T>) {
    super(repository);
  }

  decidePagination(
    _query: CrudParsedQueryInterface<T>,
    _options: CrudContextOptionsInterface<T>,
  ): boolean {
    return true;
  }

  exposedBuildWhere(context: CrudContextInterface<T>): WhereClause | undefined {
    return this.buildWhere(context);
  }

  exposedValidateWhereFields(
    entity: string,
    clause: WhereClause | undefined,
  ): void {
    return this.validateWhereFields(entity, clause);
  }

  exposedBuildFindOptions(
    context: CrudContextInterface<T>,
  ): RepositoryFindOptions<T> {
    return this.buildFindOptions(context);
  }

  exposedGetSelectFields(
    entity: string,
    query: CrudParsedQueryInterface<T>,
    options: CrudQueryOptionsInterface<T>,
  ): (keyof T)[] {
    return this.getSelectFields(entity, query, options);
  }
}
