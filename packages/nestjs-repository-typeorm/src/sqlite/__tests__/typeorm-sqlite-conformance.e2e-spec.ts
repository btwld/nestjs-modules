import { runRepositoryConformance } from '@concepta/nestjs-repository/conformance/adapter';

import { coveredConformanceTestApi } from '../../__fixtures__/conformance/conformance-covers.fixture.js';
import { typeOrmConformanceHarness } from '../../__fixtures__/conformance/conformance-harness.fixture.js';
import { TypeOrmSqliteRepositoryModule } from '../typeorm-sqlite-repository.module.js';

runRepositoryConformance(
  typeOrmConformanceHarness(
    'typeorm/sqlite',
    TypeOrmSqliteRepositoryModule,
    { type: 'better-sqlite3', database: ':memory:' },
    // One connection: transactions run one at a time.
    { concurrentTransactions: 'refused', deferredReferences: 'supported' },
  ),
  coveredConformanceTestApi({ describe, it, beforeAll, afterAll, beforeEach }),
);
