import { readFileSync } from 'fs';

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8');

const PLUGIN = '../../../plugins/bitwild-nestjs';
const SKILL = `${PLUGIN}/skills/bitwild-nestjs-access-control`;

describe('the setup in the bitwild-nestjs-access-control agent skill', () => {
  it.each([
    'invoice.grants.ts',
    'role-based-api.module.ts',
    'invoice.controller.ts',
  ])('shows %s as the role-based API example has it', (file) => {
    const setup = read(`${SKILL}/references/setup.md`);
    const code = read(`./role-based-api/${file}`);

    expect(setup).toContain(`\`\`\`ts\n// ${file}\n${code}\`\`\`\n`);
  });

  it('names the version of the package it is written for', () => {
    const { version }: { version: string } = JSON.parse(
      read('../package.json'),
    );
    const skill = read(`${SKILL}/SKILL.md`);

    expect(skill).toContain(
      `compatibility: Written for @bitwild/nestjs-access-control ${version},`,
    );
    // An agent is shown the text only, not the fields above it.
    expect(skill).toContain(`This skill is written for ${version}.`);
  });
});
