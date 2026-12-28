import { mockDeep, type DeepMockProxy } from 'vitest-mock-extended';

import { ActionEnum, AppContextHost, Operation } from '@concepta/nestjs-core';
import {
  createMockCommandBus,
  createMockEventPublisher,
} from '@concepta/nestjs-core/testing';
import { type CrudContextInterface, CrudCtx } from '@concepta/nestjs-crud';
import { createMockTransaction } from '@concepta/nestjs-repository/testing';

import { type Invitation } from '../../domain/aggregates/invitation.js';
import { type InvitationService } from '../../domain/services/invitation.service.js';
import { type InvitationEntityInterface } from '../../infrastructure/persistence/interfaces/invitation-entity.interface.js';
import { InvitationMapper } from '../../infrastructure/persistence/invitation.mapper.js';
import { type InvitationRepository } from '../../infrastructure/persistence/invitation.repository.js';

export {
  createMockCommandBus,
  createMockEventPublisher,
  createMockTransaction,
};
export type { MockTransactionHandle } from '@concepta/nestjs-repository/testing';

export function createMockInvitationService(): DeepMockProxy<InvitationService> {
  return mockDeep<InvitationService>();
}

export function createMockInvitationRepository(): DeepMockProxy<InvitationRepository> {
  return mockDeep<InvitationRepository>();
}

export function createMockInvitationEntity(
  overrides: Partial<InvitationEntityInterface> = {},
): InvitationEntityInterface {
  return {
    id: 'test-id',
    code: 'test-code',
    category: 'user',
    userId: 'test-user-id',
    active: true,
    constraints: undefined,
    dateAccepted: null,
    dateRevoked: null,
    dateCreated: new Date('2026-01-01'),
    dateUpdated: new Date('2026-01-01'),
    dateDeleted: null,
    version: 1,
    ...overrides,
  };
}

/** A CRUD request context for the invitation entity, as a route hands it in. */
export function createMockCrudContext(
  crudOverrides: Partial<CrudContextInterface> = {},
) {
  const ctx = new AppContextHost();

  ctx.defineOverlay(CrudCtx, {
    entity: crudOverrides.entity ?? 'invitation',
    params: crudOverrides.params ?? {},
    query: crudOverrides.query ?? {
      fields: [],
      search: undefined,
      filter: [],
      or: [],
      sort: [],
      limit: undefined,
      offset: undefined,
      page: undefined,
      includeDeleted: undefined,
    },
    options: crudOverrides.options ?? {},
    operation: crudOverrides.operation ?? Operation.Read,
    action: crudOverrides.action ?? ActionEnum.READ,
  });

  return ctx.require(CrudCtx).withCrud();
}

const invitationMapper = new InvitationMapper();

export function toInvitationDomain(
  entity: InvitationEntityInterface,
): Invitation {
  return invitationMapper.toDomain(entity);
}
