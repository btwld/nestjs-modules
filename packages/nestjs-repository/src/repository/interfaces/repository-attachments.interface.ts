import {
  type AuthorityInterface,
  type HookWithSpec,
} from '@concepta/nestjs-core';

import { type AuthorityRegistration } from '../../authority/interfaces/authority-registration.interface.js';
import { type RowScopeRegistration } from '../../row-scope/interfaces/row-scope-registration.interface.js';
import { type RowScopeInterface } from '../../row-scope/interfaces/row-scope.interface.js';

import { type RepositoryBindingInterface } from './repository-binding.interface.js';

/**
 * What `RepositoryModule.forRoot()` bound and attached to one repository.
 */
export interface RepositoryAttachmentsInterface {
  /** Whether the repository was built with a hook resolver. */
  readonly hasHookResolver: boolean;

  /** The entity's declarations, once bound. */
  readonly binding?: RepositoryBindingInterface;

  /** The bound hooks, normalized. */
  readonly hooks: HookWithSpec[];

  /** The attached row scope resolver. */
  readonly rowScope?: RowScopeInterface;

  /** The declaration the resolver was attached from. */
  readonly rowScopeOrigin?: RowScopeRegistration;

  /** The attached authority. */
  readonly authority?: AuthorityInterface;

  /** The declaration the authority was attached from. */
  readonly authorityOrigin?: AuthorityRegistration;
}
