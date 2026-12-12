import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { Extractor, ExtractorConfig } from '@microsoft/api-extractor';

import { apiModelPath, loadApiLookup } from './api-lookup.mjs';

const DTS = `
export declare class Widget {
  constructor(name: string);
  save(options: { force: boolean }): void;
  readonly size: number;
}
export interface Shape {
  area(): number;
}
export type Color = 'red' | 'blue';
export declare function paint(color: Color): void;
`;

const pkg = {
  name: '@scratch/widgets',
  version: '1.0.0',
  exports: {
    '.': { types: './dist/index.d.ts', default: './dist/index.js' },
    './extra': { types: './dist/extra.d.ts', default: './dist/extra.js' },
  },
};

let dir;

/** Write a one-entry package and build its API model with API Extractor. */
function buildModel() {
  dir = mkdtempSync(join(tmpdir(), 'api-lookup-'));
  mkdirSync(join(dir, 'dist'));
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg));
  const entryFile = join(dir, 'dist', 'index.d.ts');
  writeFileSync(entryFile, DTS);

  const config = ExtractorConfig.prepare({
    configObject: {
      projectFolder: dir,
      mainEntryPointFilePath: entryFile,
      compiler: {
        overrideTsconfig: {
          compilerOptions: { strict: true, skipLibCheck: true },
          files: [entryFile],
        },
      },
      apiReport: { enabled: false },
      docModel: {
        enabled: true,
        apiJsonFilePath: apiModelPath(dir, pkg.exports['.'].types),
      },
      dtsRollup: { enabled: false },
      tsdocMetadata: { enabled: false },
    },
    configObjectFullPath: join(dir, 'api-extractor.json'),
    packageJsonFullPath: join(dir, 'package.json'),
  });
  const result = Extractor.invoke(config, {
    localBuild: true,
    messageCallback: (message) => {
      message.handled = true;
    },
  });
  if (!result.succeeded) throw new Error('API Extractor failed on the fixture');
}

describe('loadApiLookup', () => {
  beforeAll(buildModel);
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it.each([
    ['a type', 'Color', true],
    ['a function', 'paint', true],
    ['a class', 'Widget', true],
    ['a #member method', 'Widget#save', true],
    ['a #member property', 'Widget#size', true],
    ['a #constructor', 'Widget#constructor', true],
    ['a name that is not exported', 'Gadget', false],
    ['a member the class does not have', 'Widget#load', false],
    // `options` is only a parameter of save(), never a member.
    ['a parameter sharing a member’s name', 'Widget#options', false],
    ['a #constructor on an interface with none', 'Shape#constructor', false],
  ])('resolves %s: %s → %s', (_case, symbol, found) => {
    expect(loadApiLookup(dir, pkg).apiSymbolExists('.', symbol)).toBe(found);
  });

  it('fails loudly for an entry point whose model is missing', () => {
    const { apiSymbolExists, errors } = loadApiLookup(dir, pkg);

    expect(errors).toEqual([
      '@scratch/widgets: no API model for ./extra (dist/api-extractor/extra.api.json); run node scripts/api-report.mjs --model',
    ]);
    expect(apiSymbolExists('./extra', 'Widget')).toBe(false);
  });
});
