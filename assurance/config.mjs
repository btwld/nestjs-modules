// Modules this ledger requires (core §8), and the Rockets evidence profile.
// This file is code from the repository: a change to it, or to the profile it
// imports, changes what the checker verifies.
import { fileURLToPath } from 'node:url';
import { rocketsProfile } from '../scripts/assurance/rockets-profile.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

export default {
  // ts-provisional@0.1 and files-provisional@0.1 from @tsyche/assurance-ledger:
  // the only modules the ledger requires
  builtins: true,
  modules: [],
  // rockets@0.1: the cover rules and checks of the retired manifest check
  profiles: [rocketsProfile({ root })],
};
