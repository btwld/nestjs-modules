import { readFileSync } from 'fs';

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8');

const PLUGIN = '../../../plugins/bitwild-nestjs';
const SKILL = `${PLUGIN}/skills/bitwild-nestjs-crud`;

describe('the code in the bitwild-nestjs-crud agent skill', () => {
  it.each([
    { file: 'app.module.ts', reference: 'setup.md' },
    { file: 'product.entity.ts', reference: 'setup.md' },
    { file: 'product.schemas.ts', reference: 'setup.md' },
    { file: 'product.module.ts', reference: 'setup.md' },
    { file: 'catalog.policy.ts', reference: 'setup.md' },
    { file: 'category.controller.ts', reference: 'controllers.md' },
  ])(
    'shows $file as the product catalog example has it',
    ({ file, reference }) => {
      const text = read(`${SKILL}/references/${reference}`);
      const code = read(`./product-catalog/${file}`);

      expect(text).toContain(`\`\`\`ts\n// ${file}\n${code}\`\`\`\n`);
    },
  );

  it('names the version of the package it is written for', () => {
    const { version }: { version: string } = JSON.parse(
      read('../package.json'),
    );
    const skill = read(`${SKILL}/SKILL.md`);

    expect(skill).toContain(
      `compatibility: Written for @bitwild/nestjs-crud ${version},`,
    );
    // An agent is shown the text only, not the fields above it.
    expect(skill).toContain(`This skill is written for ${version}.`);
  });
});
