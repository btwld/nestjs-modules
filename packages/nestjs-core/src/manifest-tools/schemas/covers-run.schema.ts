import { z } from 'zod';

const text = z.string().trim().min(1);

const coversCaseSchema = z.strictObject({
  file: text,
  name: text,
  covers: z.array(text),
  outcome: z.enum(['passed', 'failed', 'skipped']),
});

/**
 * The covers file a test run writes: for each project (`unit`, `e2e`), the
 * run it came from and every test case with the ids it covered.
 */
export const coversRunSchema = z.strictObject({
  runId: text,
  projects: z.record(
    text,
    z.strictObject({ runId: text, cases: z.array(coversCaseSchema) }),
  ),
});
