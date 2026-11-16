import { z } from 'zod';

import {
  type ManifestDecIdSchema,
  type ManifestEntryIdSchema,
  type ManifestFeatIdSchema,
  type ManifestFndIdSchema,
  type ManifestInvIdSchema,
  type ManifestOvrIdSchema,
  type ManifestSecIdSchema,
} from '../interfaces/manifest-id-schema.interface.js';

/**
 * The module codes a manifest id may start with: one per v8 package, plus
 * `SHARED` for cross-cutting decision records.
 */
export const moduleCodeSchema = z.enum([
  'CORE',
  'REPOSITORY',
  'TYPEORM',
  'DRIZZLE',
  'CRUD',
  'ACCESS',
  'AUTHENTICATION',
  'FEDERATED',
  'USER',
  'PASSWORD',
  'ROLE',
  'OTP',
  'INVITATION',
  'CACHE',
  'FILE',
  'SHARED',
]);

/**
 * One digit. Ids end in three of these, so `001` is valid and `01` or `0001`
 * is refused by the inferred type as well as at runtime.
 */
const digit = z.enum(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);

/** `<MODULE>-SEC-<NNN>`: a security invariant. */
export const secIdSchema: ManifestSecIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-SEC-',
  digit,
  digit,
  digit,
]);

/** `<MODULE>-INV-<NNN>`: a behavioural invariant. */
export const invIdSchema: ManifestInvIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-INV-',
  digit,
  digit,
  digit,
]);

/** `<MODULE>-FEAT-<NNN>`: a feature commitment, including "won't do". */
export const featIdSchema: ManifestFeatIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-FEAT-',
  digit,
  digit,
  digit,
]);

/** `<MODULE>-OVR-<NNN>`: a registered override of a `SEC` entry. */
export const ovrIdSchema: ManifestOvrIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-OVR-',
  digit,
  digit,
  digit,
]);

/** Any manifest entry id. */
export const entryIdSchema: ManifestEntryIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-',
  z.enum(['SEC', 'INV', 'FEAT', 'OVR']),
  '-',
  digit,
  digit,
  digit,
]);

/** `<MODULE>-DEC-<NNN>`: a decision record. */
export const decIdSchema: ManifestDecIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-DEC-',
  digit,
  digit,
  digit,
]);

/** `<MODULE>-FND-<NNN>`: a non-security finding. */
export const fndIdSchema: ManifestFndIdSchema = z.templateLiteral([
  moduleCodeSchema,
  '-FND-',
  digit,
  digit,
  digit,
]);

/** A canonical-fact label, `F1`, `F12`: provenance only, never resolved. */
export const factRefSchema = z.templateLiteral([
  'F',
  z.string().regex(/^[1-9]\d*$/),
]);

/** An OWASP ASVS requirement, `V8.2.1`. */
export const asvsRequirementSchema = z.templateLiteral([
  'V',
  z.string().regex(/^\d+$/),
  '.',
  z.string().regex(/^\d+$/),
  '.',
  z.string().regex(/^\d+$/),
]);
