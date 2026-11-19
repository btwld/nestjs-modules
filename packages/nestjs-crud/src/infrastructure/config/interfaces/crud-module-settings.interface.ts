/**
 * Module-wide crud settings, given to `forRoot()` (or `register()`) as
 * `settings`.
 */
export interface CrudModuleSettingsInterface {
  /**
   * The most rows a list returns when its route gives no maxLimit of its
   * own; a larger `?limit=` is taken as this. Defaults to `100`. `false`
   * leaves those lists uncapped.
   */
  maxLimit?: number | false;
}
