import { readFileSync } from 'fs';

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8');

const PLUGIN = '../../../plugins/bitwild-nestjs';
const SKILL = `${PLUGIN}/skills/bitwild-nestjs-repository`;

describe('the tenant setup in the bitwild-nestjs-repository agent skill', () => {
  it.each([
    'order.entity.ts',
    'tenant.row-scope.ts',
    'app.module.ts',
    'orders.module.ts',
    'orders.e2e-spec.ts',
  ])('shows %s as the tenant orders example has it', (file) => {
    const setup = read(`${SKILL}/references/tenant-setup.md`);
    const code = read(`./tenant-orders/${file}`);

    expect(setup).toContain(`\`\`\`ts\n// ${file}\n${code}\`\`\`\n`);
  });

  it('names the version of the package it is written for', () => {
    const { version }: { version: string } = JSON.parse(
      read('../package.json'),
    );
    const plugin: { version: string } = JSON.parse(
      read(`${PLUGIN}/.claude-plugin/plugin.json`),
    );

    expect(plugin.version).toBe(version);
    const skill = read(`${SKILL}/SKILL.md`);
    expect(skill).toContain(
      `compatibility: Written for @bitwild/nestjs-repository ${version},`,
    );
    // An agent is shown the text only, not the fields above it.
    expect(skill).toContain(`This skill is written for ${version}.`);
  });
});
