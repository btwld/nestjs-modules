/** A decision record's front matter, as the check reads it. */
export interface ManifestDecisionRecordInterface {
  id: string;
  /** MADR status: `proposed`, `accepted`, `rejected`, `deprecated` or `superseded by …`. */
  status: string;
  affects: string[];
  /** The record's path, for messages. */
  path: string;
}
