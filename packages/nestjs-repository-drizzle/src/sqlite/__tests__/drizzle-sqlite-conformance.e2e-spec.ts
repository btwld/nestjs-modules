import { runRepositoryConformance } from '@concepta/nestjs-repository/conformance/adapter';

import { coveredConformanceTestApi } from '../../__fixtures__/conformance/conformance-covers.fixture.js';

import { drizzleSqliteConformanceHarness } from '../__fixtures__/conformance-sqlite-harness.fixture.js';

runRepositoryConformance(
  drizzleSqliteConformanceHarness(),
  coveredConformanceTestApi({ describe, it, beforeAll, afterAll, beforeEach }),
);
