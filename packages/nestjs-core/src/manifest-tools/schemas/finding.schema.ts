import { z } from 'zod';

import {
  decIdSchema,
  entryIdSchema,
  fndIdSchema,
} from './manifest-id.schema.js';

const text = z.string().trim().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const findingBase = {
  id: fndIdSchema,
  fingerprint: text,
  aliases: z.array(text),
  kind: z.enum([
    'stale-doc',
    'contradiction',
    'untested-guarantee',
    'gap',
    'api-change',
    'reopen-request',
  ]),
  cites: entryIdSchema.optional(),
  summary: text,
  evidence: z.array(text),
  mergedFrom: z.array(
    z.strictObject({ source: text, date: isoDate, reviewer: text }),
  ),
  firstSeen: isoDate,
};

/**
 * One non-security finding in a package's ledger. Security findings never go
 * here, nor into any tracked file; a private advisory is opened for one only
 * once it affects a stable release.
 */
export const findingSchema = z.discriminatedUnion('status', [
  z.strictObject({
    ...findingBase,
    status: z.literal('open'),
    resolution: z.null(),
  }),
  z.strictObject({
    ...findingBase,
    status: z.literal('fixed'),
    resolution: z.string().regex(/^[0-9a-f]{7,40}$/),
  }),
  z.strictObject({
    ...findingBase,
    status: z.literal('settled'),
    resolution: decIdSchema,
  }),
]);

/** A package's findings ledger: findings sorted by id. */
export const findingLedgerSchema = z.array(findingSchema);
