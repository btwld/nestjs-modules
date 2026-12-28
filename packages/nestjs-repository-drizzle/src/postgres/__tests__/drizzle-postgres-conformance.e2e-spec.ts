import { runRepositoryConformance } from '@concepta/nestjs-repository/conformance/adapter';

import { coveredConformanceTestApi } from '../../__fixtures__/conformance/conformance-covers.fixture.js';

import { drizzlePostgresConformanceHarness } from '../__fixtures__/conformance-postgres-harness.fixture.js';
import { pgliteDatabase } from '../__fixtures__/postgres-databases.fixture.js';

runRepositoryConformance(
  drizzlePostgresConformanceHarness(
    'drizzle-postgres/pglite',
    pgliteDatabase,
    'refused',
  ),
  coveredConformanceTestApi({ describe, it, beforeAll, afterAll, beforeEach }),
);
