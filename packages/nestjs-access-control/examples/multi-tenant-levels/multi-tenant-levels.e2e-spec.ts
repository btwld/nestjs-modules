import supertest from 'supertest';

import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { accessGrantsProblems } from '@bitwild/nestjs-access-control';
import { type Actor, authorityRuleProblems } from '@bitwild/nestjs-core';

import { bearer, refused } from '../shared/demo-e2e.util.js';

import { ACCESS_LEVELS } from './access-level.type.js';
import { levelGrants, levelRules, ownRecordsOnly } from './level-rules.util.js';
import { MultiTenantLevelsModule } from './multi-tenant-levels.module.js';
import { ROLE_LEVELS } from './tenant-directory.js';

const TELESCOPE = {
  id: 'p-1',
  tenantId: 'acme',
  ownerId: 'alice',
  name: 'Telescope',
};
const LAUNCHPAD = {
  id: 'p-2',
  tenantId: 'acme',
  ownerId: 'bob',
  name: 'Launchpad',
};
const FUEL_STUDY = {
  id: 'p-4',
  tenantId: 'acme',
  ownerId: 'cara',
  name: 'Fuel study',
};

describe('Example: multi-tenant access levels', () => {
  describe('levels', () => {
    it('stand for rules', () => {
      expect(levelRules('project', 'none')).toEqual([]);
      expect(levelRules('project', 'edit-own')).toEqual([
        { action: ['read', 'create', 'update'], subject: 'project' },
      ]);
      expect(levelRules('project', 'full')).toEqual([
        { action: ['read', 'create', 'update', 'delete'], subject: 'project' },
      ]);
    });

    it.each(ACCESS_LEVELS)(
      '%s stands for rules the module accepts',
      (level) => {
        expect(
          authorityRuleProblems(levelRules('project', level), level),
        ).toEqual([]);
      },
    );

    it('limit edit-own to the caller’s own records for edits, not reads', () => {
      const member: Actor = { kind: 'role', roles: ['member'] };

      expect(
        ['read', 'create', 'update'].map((action) =>
          ownRecordsOnly(ROLE_LEVELS, member, 'project', action),
        ),
      ).toEqual([false, true, true]);
    });

    it('make grants the module accepts', () => {
      expect(accessGrantsProblems(levelGrants(ROLE_LEVELS))).toEqual([]);
    });
  });

  describe('routes', () => {
    let app: INestApplication;
    let api: ReturnType<typeof supertest>;

    beforeEach(async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [MultiTenantLevelsModule],
      }).compile();

      app = moduleRef.createNestApplication();
      await app.init();
      api = supertest(app.getHttpServer());
    });

    afterEach(() => app.close());

    it('lets a manager delete a project in their tenant', async () => {
      await api
        .delete('/tenants/acme/projects/p-2')
        .set(bearer('alice'))
        .expect(200);

      await api
        .get('/tenants/acme/projects')
        .set(bearer('alice'))
        .expect(200)
        .expect([TELESCOPE, FUEL_STUDY]);
    });

    it('gives the same person only a guest’s access in another tenant', async () => {
      await api
        .get('/tenants/globex/projects')
        .set(bearer('alice'))
        .expect(200)
        .expect([
          { id: 'p-3', tenantId: 'globex', ownerId: 'gina', name: 'Orbit' },
        ]);

      await api
        .delete('/tenants/globex/projects/p-3')
        .set(bearer('alice'))
        .expect(403)
        .expect(refused('delete', 'project', 'no-grant'));
    });

    it('shows a contractor on view-own only their own projects', () =>
      api
        .get('/tenants/acme/projects')
        .set(bearer('cara'))
        .expect(200)
        .expect([FUEL_STUDY]));

    it('lets a member rename their own project, not a colleague’s', async () => {
      await api
        .patch('/tenants/acme/projects/p-2')
        .set(bearer('bob'))
        .send({ name: 'Launchpad 2' })
        .expect(200)
        .expect({ ...LAUNCHPAD, name: 'Launchpad 2' });

      await api
        .patch('/tenants/acme/projects/p-1')
        .set(bearer('bob'))
        .send({ name: 'Mine now' })
        .expect(403)
        .expect(refused('update', 'project', 'access-query'));
    });

    it('makes a member the owner of what they create', async () => {
      const { body } = await api
        .post('/tenants/acme/projects')
        .set(bearer('bob'))
        .send({ name: 'Pad B' })
        .expect(201);

      expect(body).toEqual({
        id: expect.any(String),
        tenantId: 'acme',
        ownerId: 'bob',
        name: 'Pad B',
      });
    });

    it('keeps the budget from a member and shows it to a manager', async () => {
      await api
        .get('/tenants/acme/budget')
        .set(bearer('bob'))
        .expect(403)
        .expect(refused('read', 'budget', 'no-grant'));

      await api
        .get('/tenants/acme/budget')
        .set(bearer('alice'))
        .expect(200)
        .expect({ tenantId: 'acme', total: 250000, spent: 90000 });
    });

    it('refuses everything in a tenant the caller does not belong to', () =>
      api
        .get('/tenants/globex/projects')
        .set(bearer('bob'))
        .expect(403)
        .expect(refused('read', 'project', 'no-grant')));
  });
});
