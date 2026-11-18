/** One test case a test run reported. */
export interface ManifestTestCaseInterface {
  /** The spec file's path from the repo root. */
  file: string;
  /** The describe titles and test title, joined by ` > `. */
  name: string;
  /** The ids the test recorded with `covers()`. */
  covers: string[];
  outcome: 'passed' | 'failed' | 'skipped';
}
