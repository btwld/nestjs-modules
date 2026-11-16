/** The annotation type `covers()` records, read back from the JUnit output. */
export const MANIFEST_COVERS_ANNOTATION = 'covers';

/** The closed list of assertion kinds a finding's fingerprint may name. */
export const FINDING_ASSERTIONS = [
  'refuses',
  'allows',
  'returns',
  'persists',
  'reports',
  'throws-code',
  'doc-claim',
  'untested',
  'api-change',
] as const;
