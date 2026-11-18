import { type ManifestTestCaseInterface } from './manifest-test-case.interface.js';

/** The test cases read from a covers file, or why it can't be used. */
export interface ManifestCoversRunResultInterface {
  /** Every project's test cases, in project order; empty when `errors` isn't. */
  cases: ManifestTestCaseInterface[];
  /** One message per problem; the file is usable only when this is empty. */
  errors: string[];
}
