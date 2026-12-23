import { covers } from '@tsyche/assurance-ledger/covers';

import { Test } from '@nestjs/testing';

import { CrudModule } from '../crud.module.js';
import { type CrudModuleSettingsInterface } from '../infrastructure/config/interfaces/crud-module-settings.interface.js';
import { CrudMaxLimit } from '../infrastructure/decorators/routes/crud-max-limit.decorator.js';
import { CrudDecoratorException } from '../infrastructure/exceptions/crud-decorator.exception.js';
import { CrudSettingsException } from '../infrastructure/exceptions/crud-settings.exception.js';
import { CrudAllowAllPolicy } from '../infrastructure/policies/crud-allow-all.policy.js';

/** Each maxLimit that is neither a positive whole number nor false. */
const INVALID = [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY];

describe('a maxLimit that is not a positive whole number or false', () => {
  const compile = (
    crud: ReturnType<typeof CrudModule.forRoot | typeof CrudModule.register>,
  ) => Test.createTestingModule({ imports: [crud] }).compile();

  test.for(INVALID)(
    'refuses %s in forRoot’s settings at startup',
    covers('CRUD-SEC-031', async (maxLimit) => {
      await expect(
        compile(
          CrudModule.forRoot({
            requestPolicy: new CrudAllowAllPolicy(),
            settings: { maxLimit },
          }),
        ),
      ).rejects.toThrow(CrudSettingsException);
    }),
  );

  it('takes no settings in register() or registerAsync()', () => {
    const registerOptions: Parameters<typeof CrudModule.register>[0] = {
      // @ts-expect-error settings are forRoot()'s alone
      settings: { maxLimit: 4 },
    };
    const registerAsyncOptions: Parameters<typeof CrudModule.registerAsync>[0] =
      {
        // @ts-expect-error settings are forRoot()'s alone
        useFactory: () => ({ settings: { maxLimit: 4 } }),
      };

    expect(registerOptions).toBeDefined();
    expect(registerAsyncOptions).toBeDefined();
  });

  it(
    'refuses one a forRootAsync factory gives at startup',
    covers('CRUD-SEC-031', async () => {
      await expect(
        compile(
          CrudModule.forRootAsync({
            useFactory: () => ({
              requestPolicy: new CrudAllowAllPolicy(),
              settings: { maxLimit: 0 },
            }),
          }),
        ),
      ).rejects.toThrow(CrudSettingsException);
    }),
  );

  test.for<CrudModuleSettingsInterface>([
    { maxLimit: 1 },
    { maxLimit: false },
    {},
  ])(
    'starts with settings $maxLimit',
    covers('CRUD-SEC-031', async (settings) => {
      const moduleRef = await compile(
        CrudModule.forRoot({
          requestPolicy: new CrudAllowAllPolicy(),
          settings,
        }),
      );
      await moduleRef.close();
    }),
  );

  test.for(INVALID)(
    'refuses @CrudMaxLimit(%s)',
    covers('CRUD-SEC-031', (maxLimit) => {
      expect(() => CrudMaxLimit(maxLimit)).toThrow(CrudDecoratorException);
    }),
  );

  test.for<number | false>([1, false])(
    'accepts @CrudMaxLimit(%s)',
    covers('CRUD-SEC-031', (maxLimit) => {
      expect(() => CrudMaxLimit(maxLimit)).not.toThrow();
    }),
  );
});
