import { type OAuthParamsInterface } from './oauth-params.interface.js';

/**
 * Interface for OAuth authentication parameters that can be passed via query parameters
 */
export type OAuthAuthenticateOptionsInterface = Pick<
  OAuthParamsInterface,
  'state'
> & {
  scope?: string[];
  /**
   * Callback URL for OAuth redirect
   */
  callbackURL?: string;
};
