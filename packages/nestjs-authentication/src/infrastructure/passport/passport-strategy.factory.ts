import { type Strategy } from 'passport-strategy';

import { type Type } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

/**
 * Builds the base class of a Passport strategy registered under
 * `strategyName`. The module runs on Nest's Express platform only.
 */
export const PassportStrategyFactory = <T extends Strategy>(
  strategy: Type<T>,
  strategyName: string,
) => PassportStrategy<Type<T>>(strategy, strategyName);
