import { z } from 'zod';

import {
  asvsRequirementSchema,
  decIdSchema,
  entryIdSchema,
  factRefSchema,
  featIdSchema,
  fndIdSchema,
  invIdSchema,
  moduleCodeSchema,
  ovrIdSchema,
  secIdSchema,
} from './manifest-id.schema.js';

const text = z.string().trim().min(1);

/** An exported or declared TypeScript name, optionally with a member. */
const symbolSchema = z.string().regex(/^[A-Za-z_$][\w$]*(#[A-Za-z_$][\w$]*)?$/);

/** A package entry point: `.` or `./sub/path`. */
const entryPointSchema = z.string().regex(/^\.(\/[a-z0-9-]+)*$/);

const packageNameSchema = z.string().regex(/^@[a-z0-9-]+\/[a-z0-9-]+$/);

/**
 * Where a guarantee lives in the code: a file under the package's `src/` and
 * a symbol declared in it (`Name` or `Class#member`). Symbols, never line
 * numbers, so moving code doesn't change the reference.
 */
export const codeRefSchema = z.strictObject({
  file: z.string().regex(/^src\/.+\.ts$/),
  symbol: symbolSchema,
});

/** What supports an entry. The code is the source of truth, so `code` is required. */
export const evidenceSchema = z.strictObject({
  code: z.array(codeRefSchema).min(1),
  facts: z.array(factRefSchema).optional(),
  decisions: z.array(decIdSchema).optional(),
  findings: z.array(fndIdSchema).optional(),
});

/**
 * `dependsOn` names entries of another package's manifest that this entry
 * relies on, such as a guarantee the package's own code doesn't enforce.
 * Each must exist there and be accepted or observed. Entries of the same
 * manifest go in `boundedBy` instead.
 */
const entryBase = {
  title: text,
  statement: text,
  evidence: evidenceSchema,
  dependsOn: z.array(entryIdSchema).min(1).optional(),
};

const decided = {
  status: z.enum(['accepted', 'rejected']),
  decidedIn: decIdSchema,
};

const secFields = {
  kind: z.literal('SEC'),
  id: secIdSchema,
  ...entryBase,
  asvs: asvsRequirementSchema.optional(),
};

/** A security invariant. Never `observed`: only the user accepts or rejects one. */
export const secEntrySchema = z.discriminatedUnion('status', [
  z.strictObject({ ...secFields, status: z.literal('candidate') }),
  z.strictObject({ ...secFields, ...decided }),
]);

const invFields = { kind: z.literal('INV'), id: invIdSchema, ...entryBase };

/** A behavioural invariant. */
export const invEntrySchema = z.discriminatedUnion('status', [
  z.strictObject({ ...invFields, status: z.literal('candidate') }),
  z.strictObject({ ...invFields, status: z.literal('observed') }),
  z.strictObject({ ...invFields, ...decided }),
]);

const featFields = {
  kind: z.literal('FEAT'),
  id: featIdSchema,
  ...entryBase,
  commitment: z.enum(['will', 'wont']),
  enforcedBy: codeRefSchema.optional(),
  boundedBy: z
    .array(z.union([secIdSchema, invIdSchema]))
    .min(1)
    .optional(),
};

/**
 * A feature commitment. `commitment: 'wont'` is an explicit "won't do";
 * `enforcedBy` names the refusal that enforces it, when one exists.
 * `boundedBy` names the `SEC` and `INV` entries of the same manifest that
 * limit what the feature may do, so a change to a bound shows in the lock.
 */
export const featEntrySchema = z.discriminatedUnion('status', [
  z.strictObject({ ...featFields, status: z.literal('candidate') }),
  z.strictObject({ ...featFields, status: z.literal('observed') }),
  z.strictObject({ ...featFields, ...decided }),
]);

const ovrFields = {
  kind: z.literal('OVR'),
  id: ovrIdSchema,
  ...entryBase,
  relaxes: secIdSchema,
  option: text,
};

/** A registered override: the `SEC` it relaxes and the option that switches it on. */
export const ovrEntrySchema = z.discriminatedUnion('status', [
  z.strictObject({ ...ovrFields, status: z.literal('candidate') }),
  z.strictObject({ ...ovrFields, ...decided }),
]);

export const manifestEntrySchema = z.discriminatedUnion('kind', [
  secEntrySchema,
  invEntrySchema,
  featEntrySchema,
  ovrEntrySchema,
]);

/** An id taken out of use. It stays listed so it is never reused. */
export const retiredEntrySchema = z.strictObject({
  id: entryIdSchema,
  retiredIn: decIdSchema,
  reason: text,
});

const optionBase = { path: text, absentMeans: text };

/** An option the app declares, and what it is. */
export const expectationOptionSchema = z.discriminatedUnion('classification', [
  z.strictObject({
    ...optionBase,
    classification: z.literal('unclassified'),
  }),
  z.strictObject({
    ...optionBase,
    classification: z.literal('feature-switch'),
    entry: featIdSchema,
  }),
  z.strictObject({
    ...optionBase,
    classification: z.literal('override'),
    entry: ovrIdSchema,
  }),
]);

/** Code the app supplies, and the entries that code must keep. */
export const portSchema = z.strictObject({
  name: text,
  symbol: symbolSchema,
  entryPoint: entryPointSchema,
  suppliedBy: z.literal('app'),
  contract: z.array(entryIdSchema),
});

/** An implementation slot, its conformance suite, and the packages that fill it. */
export const adapterSlotSchema = z.strictObject({
  name: text,
  symbol: symbolSchema,
  entryPoint: entryPointSchema,
  conformance: z.string().regex(/^\.(\/[a-z0-9-]+)+$/),
  implementations: z.array(packageNameSchema).min(1),
});

/**
 * A module manifest, schema version 1. Every object is strict: an unknown
 * key fails.
 */
export const manifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  module: moduleCodeSchema,
  package: packageNameSchema,
  baseline: z.string().regex(/^[0-9a-f]{40}$/),
  asvsVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  entries: z.array(manifestEntrySchema),
  retired: z.array(retiredEntrySchema),
  expectations: z.strictObject({ options: z.array(expectationOptionSchema) }),
  ports: z.array(portSchema),
  adapterSlots: z.array(adapterSlotSchema),
});
