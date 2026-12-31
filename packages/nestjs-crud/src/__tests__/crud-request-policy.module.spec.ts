import { covers } from '@tsyche/assurance-ledger/covers';

import {
  Inject,
  Injectable,
  Logger,
  Module,
  type DynamicModule,
  type Type,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';

import {
  CRUD_NO_REQUEST_POLICY_WARNING,
  CRUD_REQUEST_POLICY_TOKEN,
} from '../crud.constants.js';
import { CrudModule } from '../crud.module.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';
import { type CrudRequestPolicyInterface } from '../infrastructure/policies/interfaces/crud-request-policy.interface.js';

/** Sees the policy as a resolver in the same module does. */
@Injectable()
class PolicyProbe {
  constructor(
    @Inject(CRUD_REQUEST_POLICY_TOKEN)
    readonly policy: CrudRequestPolicyInterface,
  ) {}
}

const policy = (): CrudRequestPolicyInterface => ({ check: () => undefined });

async function probedWith(imports: DynamicModule[]) {
  @Module({ imports, providers: [PolicyProbe] })
  class FeatureModule {}

  const moduleRef = await Test.createTestingModule({
    imports: [FeatureModule],
  }).compile();
  return moduleRef.get(PolicyProbe).policy;
}

describe('CRUD request policy registration', () => {
  it(
    'uses the root policy in a module registering CRUD without one',
    covers(['CRUD-SEC-003', 'CRUD-FEAT-030', 'CRUD-OPT-003'], async () => {
      const root = policy();

      @Module({ imports: [CrudModule.register({})], providers: [PolicyProbe] })
      class FeatureModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [CrudModule.forRoot({ requestPolicy: root }), FeatureModule],
      }).compile();

      expect(moduleRef.select(FeatureModule).get(PolicyProbe).policy).toBe(
        root,
      );
    }),
  );

  it(
    'uses the root policy given asynchronously',
    covers('CRUD-SEC-003', async () => {
      const root = policy();

      @Module({
        imports: [CrudModule.registerAsync({ useFactory: () => ({}) })],
        providers: [PolicyProbe],
      })
      class FeatureModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [
          CrudModule.forRootAsync({
            useFactory: () => ({ requestPolicy: root }),
          }),
          FeatureModule,
        ],
      }).compile();

      expect(moduleRef.select(FeatureModule).get(PolicyProbe).policy).toBe(
        root,
      );
    }),
  );

  it(
    'uses the policy a module registered asynchronously gives',
    covers('CRUD-SEC-003', async () => {
      const own = policy();

      @Module({
        imports: [
          CrudModule.registerAsync({
            useFactory: () => ({ requestPolicy: own }),
          }),
        ],
        providers: [PolicyProbe],
      })
      class FeatureModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [
          CrudModule.forRoot({ requestPolicy: policy() }),
          FeatureModule,
        ],
      }).compile();

      expect(moduleRef.select(FeatureModule).get(PolicyProbe).policy).toBe(own);
    }),
  );

  it(
    'uses a registered module’s own policy when it gives one',
    covers(['CRUD-SEC-003', 'CRUD-FEAT-028'], async () => {
      const own = policy();

      @Module({
        imports: [CrudModule.register({ requestPolicy: own })],
        providers: [PolicyProbe],
      })
      class FeatureModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [
          CrudModule.forRoot({ requestPolicy: policy() }),
          FeatureModule,
        ],
      }).compile();

      expect(moduleRef.select(FeatureModule).get(PolicyProbe).policy).toBe(own);
    }),
  );

  it(
    'lets every request run in a module registering CRUD without any policy',
    covers(['CRUD-FEAT-028', 'CRUD-OPT-003'], async () => {
      expect(await probedWith([CrudModule.register({})])).toBeInstanceOf(
        CrudAllowAllPolicy,
      );
    }),
  );

  it(
    'lets every request run without a root policy, but in a module giving its own',
    covers('CRUD-OPT-001', async () => {
      const own = policy();

      @Module({ imports: [CrudModule.register({})], providers: [PolicyProbe] })
      class OpenModule {}

      @Module({
        imports: [CrudModule.register({ requestPolicy: own })],
        providers: [PolicyProbe],
      })
      class GuardedModule {}

      const moduleRef = await Test.createTestingModule({
        imports: [CrudModule.forRoot({}), OpenModule, GuardedModule],
      }).compile();

      // Strict: each module has a probe of its own.
      const policyIn = (module: Type) =>
        moduleRef.select(module).get(PolicyProbe, { strict: true }).policy;

      expect(policyIn(OpenModule)).toBeInstanceOf(CrudAllowAllPolicy);
      expect(policyIn(GuardedModule)).toBe(own);
    }),
  );

  describe('the warning when a module can be left without a policy', () => {
    afterEach(() => vi.restoreAllMocks());

    it(
      'warns once when forRoot gives none, though another module does',
      covers(['CRUD-FEAT-041', 'CRUD-OPT-001'], async () => {
        const warn = vi.spyOn(Logger.prototype, 'warn');

        await Test.createTestingModule({
          imports: [
            CrudModule.forRoot({}),
            CrudModule.register({ requestPolicy: policy() }),
          ],
        }).compile();

        expect(warn.mock.calls).toEqual([[CRUD_NO_REQUEST_POLICY_WARNING]]);
      }),
    );

    it(
      'without forRoot, warns once for each module giving none',
      covers('CRUD-FEAT-041', async () => {
        const warn = vi.spyOn(Logger.prototype, 'warn');

        await Test.createTestingModule({
          imports: [
            CrudModule.register({ requestPolicy: policy() }),
            CrudModule.register({}),
            CrudModule.register({}),
          ],
        }).compile();

        expect(warn.mock.calls).toEqual([
          [CRUD_NO_REQUEST_POLICY_WARNING],
          [CRUD_NO_REQUEST_POLICY_WARNING],
        ]);
      }),
    );

    it(
      'warns once when forRoot gives none',
      covers('CRUD-OPT-001', async () => {
        const warn = vi.spyOn(Logger.prototype, 'warn');

        await probedWith([CrudModule.forRoot({})]);

        expect(warn).toHaveBeenCalledTimes(1);
      }),
    );

    it(
      'warns once when register gives none and there is no forRoot',
      covers('CRUD-OPT-003', async () => {
        const warn = vi.spyOn(Logger.prototype, 'warn');

        await probedWith([CrudModule.register({})]);

        expect(warn).toHaveBeenCalledTimes(1);
      }),
    );

    test.for([
      { name: 'forRoot alone', imports: () => [CrudModule.forRoot({})] },
      { name: 'register alone', imports: () => [CrudModule.register({})] },
      {
        name: 'forRoot and register',
        imports: () => [CrudModule.forRoot({}), CrudModule.register({})],
      },
    ])(
      'warns once at startup: $name',
      covers('CRUD-FEAT-041', async ({ imports }) => {
        const warn = vi.spyOn(Logger.prototype, 'warn');

        await probedWith(imports());

        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn).toHaveBeenCalledWith(CRUD_NO_REQUEST_POLICY_WARNING);
      }),
    );

    test.for([
      {
        name: 'forRoot gives one',
        imports: () => [
          CrudModule.forRoot({ requestPolicy: policy() }),
          CrudModule.register({}),
        ],
      },
      {
        name: 'register gives one',
        imports: () => [CrudModule.register({ requestPolicy: policy() })],
      },
      {
        name: 'allow-all given on purpose',
        imports: () => [
          CrudModule.forRoot({ requestPolicy: new CrudAllowAllPolicy() }),
        ],
      },
    ])(
      'does not warn when a policy is given: $name',
      covers('CRUD-FEAT-041', async ({ imports }) => {
        const warn = vi.spyOn(Logger.prototype, 'warn');

        await probedWith(imports());

        expect(warn).not.toHaveBeenCalled();
      }),
    );
  });
});
