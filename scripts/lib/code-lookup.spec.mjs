import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { codeLookup } from './code-lookup.mjs';

const SOURCE = `
export class Widget {
  private cache = new Map();
  save(options: { force: boolean }): void {}
  protected doSave(): void {}
}
export interface Shape {
  area(): number;
}
export type Color = 'red' | 'blue';
export function paint(color: Color): void {}
export const DEFAULT_COLOR: Color = 'red';
export enum Size { Small, Large }
`;

let dir;

describe('codeLookup', () => {
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'code-lookup-'));
    mkdirSync(join(dir, 'src'));
    writeFileSync(join(dir, 'src', 'widget.ts'), SOURCE);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it.each([
    ['a class', 'Widget', true],
    ['a method', 'Widget#save', true],
    ['a protected method', 'Widget#doSave', true],
    ['a private property', 'Widget#cache', true],
    ['an interface member', 'Shape#area', true],
    ['a type alias', 'Color', true],
    ['a function', 'paint', true],
    ['a const', 'DEFAULT_COLOR', true],
    ['an enum', 'Size', true],
    ['a renamed symbol', 'Gadget', false],
    ['a removed member', 'Widget#load', false],
    // `options` is only a parameter of save(), never a member.
    ['a parameter sharing a member’s name', 'Widget#options', false],
  ])('resolves %s: %s → %s', (_case, symbol, found) => {
    expect(codeLookup(dir)('src/widget.ts', symbol)).toBe(found);
  });

  it('answers false for a file that no longer exists', () => {
    expect(codeLookup(dir)('src/gone.ts', 'Widget')).toBe(false);
  });
});
