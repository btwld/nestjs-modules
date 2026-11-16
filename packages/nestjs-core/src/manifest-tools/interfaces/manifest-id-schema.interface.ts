import { type z } from 'zod';

import {
  type ManifestAnyEntryId,
  type ManifestDecId,
  type ManifestFeatId,
  type ManifestFndId,
  type ManifestInvId,
  type ManifestOvrId,
  type ManifestSecId,
} from './manifest-id.type.js';

// Named schema types for the ids. Each id type is a union of every module
// code and three-digit number; declaring the schemas through these interfaces
// keeps declaration emit printing the name instead of expanding the union
// into every schema that contains an id.

/** The schema of a `SEC` id. */
export interface ManifestSecIdSchema extends z.ZodType<ManifestSecId> {}

/** The schema of an `INV` id. */
export interface ManifestInvIdSchema extends z.ZodType<ManifestInvId> {}

/** The schema of a `FEAT` id. */
export interface ManifestFeatIdSchema extends z.ZodType<ManifestFeatId> {}

/** The schema of an `OVR` id. */
export interface ManifestOvrIdSchema extends z.ZodType<ManifestOvrId> {}

/** The schema of any entry id. */
export interface ManifestEntryIdSchema extends z.ZodType<ManifestAnyEntryId> {}

/** The schema of a `DEC` id. */
export interface ManifestDecIdSchema extends z.ZodType<ManifestDecId> {}

/** The schema of an `FND` id. */
export interface ManifestFndIdSchema extends z.ZodType<ManifestFndId> {}
