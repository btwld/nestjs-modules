import { type z } from 'zod';

import { type moduleCodeSchema } from '../schemas/manifest-id.schema.js';

/** A module code: one per v8 package, plus `SHARED`. */
export type ManifestModuleCode = z.infer<typeof moduleCodeSchema>;

type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

/** Exactly three digits: `001`, never `01` or `0001`. */
type IdNumber = `${Digit}${Digit}${Digit}`;

/** `<MODULE>-SEC-<NNN>`: a security invariant. */
export type ManifestSecId = `${ManifestModuleCode}-SEC-${IdNumber}`;

/** `<MODULE>-INV-<NNN>`: a behavioural invariant. */
export type ManifestInvId = `${ManifestModuleCode}-INV-${IdNumber}`;

/** `<MODULE>-FEAT-<NNN>`: a feature commitment, including "won't do". */
export type ManifestFeatId = `${ManifestModuleCode}-FEAT-${IdNumber}`;

/** `<MODULE>-OVR-<NNN>`: a registered override of a `SEC` entry. */
export type ManifestOvrId = `${ManifestModuleCode}-OVR-${IdNumber}`;

/** Any manifest entry id. */
export type ManifestAnyEntryId =
  ManifestSecId | ManifestInvId | ManifestFeatId | ManifestOvrId;

/** `<MODULE>-DEC-<NNN>`: a decision record. */
export type ManifestDecId = `${ManifestModuleCode}-DEC-${IdNumber}`;

/** `<MODULE>-FND-<NNN>`: a non-security finding. */
export type ManifestFndId = `${ManifestModuleCode}-FND-${IdNumber}`;
