import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import { manifestSchema } from '@concepta/nestjs-core/manifest-tools';

import { covers } from '../manifest.covers.js';
import { manifest } from '../manifest.js';

const packageJson: unknown = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'package.json'),
    'utf8',
  ),
);

describe('the repository manifest', () => {
  it(
    'passes the strict manifest schema',
    covers('REPOSITORY-FEAT-030', () => {
      expect(manifestSchema.safeParse(manifest).error?.issues).toBeUndefined();
    }),
  );

  it("names this package and is exported as './manifest'", () => {
    expect(packageJson).toMatchObject({
      name: manifest.package,
      exports: {
        './manifest': {
          types: './dist/manifest.d.ts',
          default: './dist/manifest.js',
        },
      },
    });
  });
});
