/** One test case read from JUnit output. */
export interface ManifestTestCaseInterface {
  /** The JUnit `classname`: the spec file's path from the repo root. */
  file: string;
  /** The JUnit `name`: the describe titles and test title, joined by ` > `. */
  name: string;
  /** The ids the test recorded with `covers()`. */
  covers: string[];
  outcome: 'passed' | 'failed' | 'skipped';
}
