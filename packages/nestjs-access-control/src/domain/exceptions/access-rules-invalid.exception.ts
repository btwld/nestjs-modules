import { type RuntimeException } from '@concepta/nestjs-core';

import { AccessControlException } from './access-control.exception.js';
import { type AccessRulesInvalidExceptionOptionsInterface } from './access-rules-invalid-exception-options.interface.js';

const MESSAGE = 'Access rules are invalid';

/**
 * Thrown when a rule set cannot be used, with every problem found in its
 * context (`problems`). At startup it fails boot, and its message lists the
 * problems. From a grants provider it refuses the call: its message and safe
 * message are generic, since the problems describe stored rules and the
 * context is for logs only.
 */
export class AccessRulesInvalidException extends AccessControlException {
  declare context: RuntimeException['context'] & { problems: string[] };

  constructor(
    problems: string[],
    options: AccessRulesInvalidExceptionOptionsInterface = {},
  ) {
    super(
      options.startup
        ? {
            message: `${MESSAGE}: %s`,
            messageParams: [problems.join('; ')],
            fault: 'usage',
          }
        : { message: MESSAGE, safeMessage: MESSAGE, fault: 'usage' },
    );

    this.errorCode = 'ACCESS_RULES_INVALID_ERROR';

    this.context = {
      ...this.context,
      problems,
    };
  }
}
