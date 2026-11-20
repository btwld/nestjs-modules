/**
 * Module-wide crud settings, given to `forRoot()` (or `register()`) as
 * `settings`.
 */
export interface CrudModuleSettingsInterface {
  /**
   * The most rows a list returns when its route gives no maxLimit of its
   * own; a larger `?limit=` is taken as this. Defaults to `100`. `false`
   * leaves those lists uncapped. Any value but a positive whole number or
   * `false` is refused at startup with `CRUD_SETTINGS_ERROR`.
   */
  maxLimit?: number | false;
}
