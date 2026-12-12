/**
 * SHARED-STD-002 ("A symbol the root entry point exports counts as exported
 * on every entry point", SHARED-DEC-016): classify the `ae-forgotten-export`
 * warnings in a package's API reports (packages/<pkg>/assurance/api/*.api.md,
 * written by scripts/api-report.mjs).
 *
 * A warning on a subpath's report for a symbol the `.` report (index.api.md)
 * exports is not a finding; any other (a symbol no entry point exports,
 * including one on `.` itself) is.
 */
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const DECLARATION =
  /^export (?:declare )?(?:abstract )?(?:class|interface|type|function|const|let|var|enum|namespace) ([A-Za-z_$][\w$]*)/gm;
const REEXPORT = /^export \{([^}]+)\}/gm;
const FORGOTTEN = /\(ae-forgotten-export\) The symbol "([^"]+)"/g;

/** The names an API report exports. */
export function exportedNames(report) {
  const names = new Set([...report.matchAll(DECLARATION)].map((m) => m[1]));
  for (const m of report.matchAll(REEXPORT)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop();
      if (name) names.add(name);
    }
  }
  return names;
}

/** The symbols an API report warns `ae-forgotten-export` about, in order, once each. */
export function forgottenExports(report) {
  return [...new Set([...report.matchAll(FORGOTTEN)].map((m) => m[1]))];
}

/**
 * Every `ae-forgotten-export` warning in one package's reports, classified.
 *
 * @param reports - report file name (`index.api.md`, `optional-casl.api.md`, …) → its text
 * @returns `[{ report, symbol, finding }]`, sorted by report then symbol;
 *   `finding` is false only for a subpath warning about a symbol `.` exports
 */
export function classifyForgottenExports(reports) {
  const root = reports['index.api.md'];
  const fromRoot = root === undefined ? new Set() : exportedNames(root);
  return Object.keys(reports)
    .sort()
    .flatMap((report) =>
      forgottenExports(reports[report])
        .sort()
        .map((symbol) => ({
          report,
          symbol,
          finding: report === 'index.api.md' || !fromRoot.has(symbol),
        })),
    );
}

/** The API reports of the package in `pkgDir`, by file name; empty without assurance/api/. */
export function readApiReports(pkgDir) {
  const dir = join(pkgDir, 'assurance', 'api');
  if (!existsSync(dir)) return {};
  return Object.fromEntries(
    readdirSync(dir)
      .filter((name) => name.endsWith('.api.md'))
      .sort()
      .map((name) => [name, readFileSync(join(dir, name), 'utf8')]),
  );
}
