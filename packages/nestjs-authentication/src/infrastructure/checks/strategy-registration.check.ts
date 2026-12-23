import { Injectable, type OnModuleInit } from '@nestjs/common';
import { ModulesContainer } from '@nestjs/core';

import { AuthenticationStrategyRegistrationException } from '../exceptions/authentication-strategy-registration.exception.js';
import { JwtStrategy } from '../strategies/jwt/jwt.strategy.js';
import { LocalStrategy } from '../strategies/local/local.strategy.js';
import { RefreshStrategy } from '../strategies/refresh/refresh.strategy.js';

const STRATEGIES = [JwtStrategy, LocalStrategy, RefreshStrategy];

/**
 * Refuses, at startup, sign-in strategies built by more than one
 * registration of the module in the application. Passport keeps one
 * strategy per name for the process, so the last one built would verify
 * every registration's guards. Only this application's modules are
 * counted, so applications built one after another in a process start.
 */
@Injectable()
export class StrategyRegistrationCheck implements OnModuleInit {
  constructor(private readonly modules: ModulesContainer) {}

  onModuleInit(): void {
    const registering = [...this.modules.values()].filter((module) =>
      STRATEGIES.some((strategy) =>
        Boolean(module.providers.get(strategy)?.instance),
      ),
    );

    if (registering.length > 1) {
      throw new AuthenticationStrategyRegistrationException();
    }
  }
}
