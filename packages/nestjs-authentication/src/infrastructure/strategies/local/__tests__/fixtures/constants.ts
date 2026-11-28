import { randomUUID } from 'crypto';

import { type LocalCredentialsInterface } from '../../interfaces/local-credentials.interface.js';

export const LOGIN_SUCCESS = {
  username: 'random_username',
  password: 'random_password',
};

export const USER_SUCCESS: LocalCredentialsInterface = {
  id: randomUUID(),
  active: true,
  passwordHash: LOGIN_SUCCESS.password,
  username: LOGIN_SUCCESS.username,
};

/** A username whose lookup fails, as it would while the user store is down. */
export const STORE_DOWN_USERNAME = 'store_down_username';

export const USER_INACTIVE: LocalCredentialsInterface = {
  id: randomUUID(),
  active: false,
  passwordHash: LOGIN_SUCCESS.password,
  username: 'inactive_username',
};
