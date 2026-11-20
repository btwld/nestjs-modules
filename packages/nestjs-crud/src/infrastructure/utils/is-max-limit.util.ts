/**
 * Whether a value can be a `maxLimit`: a positive whole number, or `false`
 * to leave a list uncapped.
 *
 * @param value - the value given as a `maxLimit`
 */
export function isMaxLimit(value: unknown): value is number | false {
  return (
    value === false ||
    (typeof value === 'number' && Number.isSafeInteger(value) && value > 0)
  );
}
