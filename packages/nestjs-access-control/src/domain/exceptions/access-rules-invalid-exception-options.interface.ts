/** Options of an `AccessRulesInvalidException`. */
export interface AccessRulesInvalidExceptionOptionsInterface {
  /**
   * Thrown at startup, before any request, where nothing is sent: the
   * message lists the problems. Otherwise the message is generic and the
   * problems are only in the context.
   */
  startup?: boolean;
}
