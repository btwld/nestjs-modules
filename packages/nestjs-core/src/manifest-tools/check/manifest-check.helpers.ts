import { type z } from 'zod';

/** The module code an id starts with: `REPOSITORY` for `REPOSITORY-SEC-001`. */
export function moduleOf(id: string): string {
  const dash = id.indexOf('-');
  return dash === -1 ? id : id.slice(0, dash);
}

/** One message per schema issue, prefixed with where it is. */
export function formatIssues(
  label: string,
  issues: readonly z.core.$ZodIssue[],
): string[] {
  return issues.map((issue) => {
    const path = issue.path.map(String).join('.');
    return `${label}${path ? `.${path}` : ''}: ${issue.message}`;
  });
}
