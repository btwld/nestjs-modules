/**
 * Code symbol lookup for the Rockets evidence profile: resolves `Name` and
 * `Name#member` among the top-level declarations of a package source file,
 * through the TypeScript compiler API.
 *
 * A file that no longer exists, a symbol that was renamed and a member that
 * was removed all answer `false`, which the check reports as evidence that
 * doesn't resolve.
 */
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import ts from 'typescript';

/** Every top-level declaration in `path`, with its member names. */
function declaredSymbols(path) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const symbols = new Map();
  const memberNames = (members) =>
    new Set(
      members
        .map((member) => member.name)
        .filter((name) => name && (ts.isIdentifier(name) || ts.isStringLiteral(name)))
        .map((name) => name.text),
    );
  for (const statement of source.statements) {
    if (
      (ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement)) &&
      statement.name
    ) {
      symbols.set(statement.name.text, memberNames(statement.members));
    } else if (
      (ts.isFunctionDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement) ||
        ts.isEnumDeclaration(statement) ||
        ts.isModuleDeclaration(statement)) &&
      statement.name
    ) {
      symbols.set(statement.name.text, new Set());
    } else if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) {
          symbols.set(declaration.name.text, new Set());
        }
      }
    }
  }
  return symbols;
}

/**
 * `codeSymbolExists(file, symbol)` for one package, `file` relative to
 * `pkgDir` (the profile turns a claim's `ts:` subject into one).
 */
export function codeLookup(pkgDir) {
  const cache = new Map();
  return (file, symbol) => {
    const path = join(pkgDir, file);
    if (!existsSync(path)) return false;
    if (!cache.has(path)) cache.set(path, declaredSymbols(path));
    const [name, member] = symbol.split('#');
    const members = cache.get(path).get(name);
    return members !== undefined && (member === undefined || members.has(member));
  };
}
