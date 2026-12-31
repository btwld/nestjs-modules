import { covers } from '@tsyche/assurance-ledger/covers';
import { of } from 'rxjs';
import { mock } from 'vitest-mock-extended';

import {
  type ArgumentsHost,
  type CanActivate,
  type ExecutionContext,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { AuthTransportUnsupportedException } from '../../exceptions/auth-transport-unsupported.exception.js';
import { AuthRouterGuards } from '../auth-router.constants.js';
import { AuthRouterGuard } from '../auth-router.guard.js';
import { AuthRouterAuthenticationFailedException } from '../exceptions/auth-router-authentication-failed.exception.js';
import { AuthRouterConfigNotAvailableException } from '../exceptions/auth-router-config-not-available.exception.js';
import { AuthRouterGuardInvalidException } from '../exceptions/auth-router-guard-invalid.exception.js';
import { AuthRouterProviderMissingException } from '../exceptions/auth-router-provider-missing.exception.js';
import { AuthRouterProviderNotSupportedException } from '../exceptions/auth-router-provider-not-supported.exception.js';

type HttpArgumentsHost = ReturnType<ArgumentsHost['switchToHttp']>;

// Mock guard classes for testing
class MockSuccessGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    return true;
  }
}

class MockFailureGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    return false;
  }
}

class MockAsyncSuccessGuard implements CanActivate {
  canActivate(_context: ExecutionContext): Promise<boolean> {
    return Promise.resolve(true);
  }
}

class MockErrorGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    throw new Error('Mock guard error');
  }
}

class MockAsyncErrorGuard implements CanActivate {
  canActivate(_context: ExecutionContext): Promise<boolean> {
    return Promise.reject(new Error('Mock async guard error'));
  }
}

class MockHttpExceptionGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    throw new UnauthorizedException('bad credentials');
  }
}

describe(AuthRouterGuard.name, () => {
  let guard: AuthRouterGuard;
  let mockExecutionContext: ExecutionContext;
  let mockAuthRouterGuards: Record<string, CanActivate>;

  const createMockExecutionContext = (provider?: string): ExecutionContext => {
    const mockRequest = { query: { provider } };
    const httpArgsHost = mock<HttpArgumentsHost>();
    httpArgsHost.getRequest.mockReturnValue(mockRequest);
    const ctx = mock<ExecutionContext>();
    ctx.getType.mockReturnValue('http');
    ctx.switchToHttp.mockReturnValue(httpArgsHost);
    return ctx;
  };

  beforeEach(async () => {
    mockAuthRouterGuards = {
      google: new MockSuccessGuard(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthRouterGuard,
        {
          provide: AuthRouterGuards,
          useValue: mockAuthRouterGuards,
        },
      ],
    }).compile();

    guard = module.get<AuthRouterGuard>(AuthRouterGuard);
  });

  describe('Guard Instance', () => {
    it('should be defined', () => {
      expect(guard).toBeDefined();
    });

    it('should be an instance of AuthRouter', () => {
      expect(guard).toBeInstanceOf(AuthRouterGuard);
    });
  });

  // A message carries the caller's own payload, so no provider is read
  // from it and no provider guard runs.
  it(
    'should refuse a call that is not HTTP, reading nothing',
    covers('AUTHN-SEC-040', async () => {
      const context = mock<ExecutionContext>();
      context.getType.mockReturnValue('rpc');
      const google = vi.spyOn(mockAuthRouterGuards.google, 'canActivate');

      await expect(guard.canActivate(context)).rejects.toThrow(
        AuthTransportUnsupportedException,
      );
      expect(context.switchToHttp).not.toHaveBeenCalled();
      expect(google).not.toHaveBeenCalled();
    }),
  );

  describe('canActivate - Provider Validation', () => {
    it(
      'should throw AuthRouterProviderMissingException when provider is missing',
      covers('AUTHN-SEC-044', async () => {
        mockExecutionContext = createMockExecutionContext();

        await expect(
          guard.canActivate(mockExecutionContext),
        ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
      }),
    );

    it(
      'should throw AuthRouterProviderMissingException when provider is empty string',
      covers('AUTHN-SEC-044', async () => {
        mockExecutionContext = createMockExecutionContext('');

        await expect(
          guard.canActivate(mockExecutionContext),
        ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
      }),
    );

    it('should throw AuthRouterProviderMissingException when provider is null', async () => {
      mockExecutionContext = createMockExecutionContext(
        null as unknown as string,
      );

      await expect(
        guard.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
    });

    it('should throw AuthRouterProviderMissingException when provider is undefined', async () => {
      mockExecutionContext = createMockExecutionContext(undefined);

      await expect(
        guard.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
    });
  });

  describe('canActivate - Guards Configuration Validation', () => {
    it(
      'should throw AuthRouterConfigNotAvailableException when guards record is not found',
      covers('AUTHN-INV-012', async () => {
        mockExecutionContext = createMockExecutionContext('google');

        const guardWithoutGuards = new AuthRouterGuard(
          null as unknown as Record<string, CanActivate>,
        );

        await expect(
          guardWithoutGuards.canActivate(mockExecutionContext),
        ).rejects.toBeInstanceOf(AuthRouterConfigNotAvailableException);
      }),
    );

    it('should throw AuthRouterConfigNotAvailableException when guards record is undefined', async () => {
      mockExecutionContext = createMockExecutionContext('google');

      const guardWithUndefinedGuards = new AuthRouterGuard(
        undefined as unknown as Record<string, CanActivate>,
      );

      await expect(
        guardWithUndefinedGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterConfigNotAvailableException);
    });

    it('should throw AuthRouterConfigNotAvailableException when guards record is not an object', async () => {
      mockExecutionContext = createMockExecutionContext('google');

      const guardWithInvalidGuards = new AuthRouterGuard(
        'not an object' as unknown as Record<string, CanActivate>,
      );

      await expect(
        guardWithInvalidGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterConfigNotAvailableException);
    });
  });

  describe('canActivate - Provider Support Validation', () => {
    it(
      'should throw AuthRouterProviderNotSupportedException when provider is not in guards record',
      covers('AUTHN-SEC-045', async () => {
        mockExecutionContext = createMockExecutionContext('unsupported');
        mockAuthRouterGuards = {
          google: new MockSuccessGuard(),
        };

        const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

        await expect(
          guardWithGuards.canActivate(mockExecutionContext),
        ).rejects.toBeInstanceOf(AuthRouterProviderNotSupportedException);
      }),
    );

    // Either message may be sent, so neither echoes the caller's provider;
    // it is kept in the context for logs.
    it(
      'should refuse an unregistered provider without echoing its name',
      covers('AUTHN-SEC-045', async () => {
        mockExecutionContext = createMockExecutionContext('facebook');
        mockAuthRouterGuards = {
          google: new MockSuccessGuard(),
        };

        const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);
        const refusal = await guardWithGuards
          .canActivate(mockExecutionContext)
          .catch((error: unknown) => error);

        expect(refusal).toBeInstanceOf(AuthRouterProviderNotSupportedException);
        expect({
          message: Reflect.get(Object(refusal), 'message'),
          safeMessage: Reflect.get(Object(refusal), 'safeMessage'),
          provider: Reflect.get(Object(refusal), 'context')?.provider,
        }).toEqual({
          message: 'The Auth Router provider is not supported.',
          safeMessage: 'The Auth Router provider is not supported.',
          provider: 'facebook',
        });
      }),
    );

    // The guards record is a plain object: a name it inherits is not a
    // registered provider.
    it.for(['constructor', 'toString', 'hasOwnProperty', '__proto__'])(
      'should refuse the inherited name %s as an unregistered provider',
      (name, ctx) =>
        covers('AUTHN-SEC-045', async (_ctx: unknown) => {
          mockExecutionContext = createMockExecutionContext(name);
          const guardWithGuards = new AuthRouterGuard({
            google: new MockSuccessGuard(),
          });

          await expect(
            guardWithGuards.canActivate(mockExecutionContext),
          ).rejects.toBeInstanceOf(AuthRouterProviderNotSupportedException);
        })(ctx),
    );
  });

  describe('canActivate - Guard Instance Validation', () => {
    it(
      'should throw AuthRouterGuardInvalidException without echoing the provider',
      covers('AUTHN-SEC-046', async () => {
        mockExecutionContext = createMockExecutionContext('google');
        mockAuthRouterGuards = {
          google: {
            canActivate: 'not a function',
          } as unknown as CanActivate,
        };

        const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);
        const refusal = await guardWithGuards
          .canActivate(mockExecutionContext)
          .catch((error: unknown) => error);

        expect(refusal).toBeInstanceOf(AuthRouterGuardInvalidException);
        expect({
          message: Reflect.get(Object(refusal), 'message'),
          safeMessage: Reflect.get(Object(refusal), 'safeMessage'),
          provider: Reflect.get(Object(refusal), 'context')?.provider,
        }).toEqual({
          message: 'An Auth Router provider guard is not configured correctly.',
          safeMessage:
            'An Auth Router provider guard is not configured correctly.',
          provider: 'google',
        });
      }),
    );
  });

  describe('canActivate - Guard Execution Success Cases', () => {
    it('should return true when guard returns boolean true', async () => {
      mockExecutionContext = createMockExecutionContext('google');
      mockAuthRouterGuards = {
        google: new MockSuccessGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);
      const result = await guardWithGuards.canActivate(mockExecutionContext);

      expect(result).toBe(true);
    });

    it(
      'should return false when guard returns boolean false',
      covers('AUTHN-SEC-046', async () => {
        mockExecutionContext = createMockExecutionContext('google');
        mockAuthRouterGuards = {
          google: new MockFailureGuard(),
        };

        const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);
        const result = await guardWithGuards.canActivate(mockExecutionContext);

        expect(result).toBe(false);
      }),
    );

    it('should return true when guard returns Promise<true>', async () => {
      mockExecutionContext = createMockExecutionContext('google');
      mockAuthRouterGuards = {
        google: new MockAsyncSuccessGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);
      const result = await guardWithGuards.canActivate(mockExecutionContext);

      expect(result).toBe(true);
    });

    // A provider guard declining asynchronously declines the call too.
    it.each<[string, CanActivate]>([
      ['Promise<false>', { canActivate: () => Promise.resolve(false) }],
      ['an Observable of false', { canActivate: () => of(false) }],
    ])('should return false when guard returns %s', async (_name, google) => {
      const guardWithGuards = new AuthRouterGuard({ google });

      await expect(
        guardWithGuards.canActivate(createMockExecutionContext('google')),
      ).resolves.toBe(false);
    });
  });

  describe('canActivate - Guard Execution Error Cases', () => {
    it('should throw AuthRouterAuthenticationFailedException when guard throws error', async () => {
      mockExecutionContext = createMockExecutionContext('google');
      mockAuthRouterGuards = {
        google: new MockErrorGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

      await expect(
        guardWithGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterAuthenticationFailedException);
    });

    it('should throw AuthRouterAuthenticationFailedException when async guard throws error', async () => {
      mockExecutionContext = createMockExecutionContext('google');
      mockAuthRouterGuards = {
        google: new MockAsyncErrorGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

      await expect(
        guardWithGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterAuthenticationFailedException);
    });

    // Either message may be sent, so neither holds the provider or the
    // provider guard's own error; both are kept in the context for logs.
    it.for<{ name: string; thrown: unknown; error: string }>([
      {
        name: 'an Error',
        thrown: new Error('Mock guard error'),
        error: 'Mock guard error',
      },
      { name: 'a non-Error', thrown: 'String error', error: 'Unknown error' },
    ])(
      'should wrap $name from the provider guard in a generic 500',
      ({ thrown, error }, ctx) =>
        covers('AUTHN-SEC-046', async (_ctx: unknown) => {
          mockExecutionContext = createMockExecutionContext('github');
          const guardWithGuards = new AuthRouterGuard({
            github: {
              canActivate: () => {
                throw thrown;
              },
            },
          });
          const refusal = await guardWithGuards
            .canActivate(mockExecutionContext)
            .catch((caught: unknown) => caught);

          expect(refusal).toBeInstanceOf(
            AuthRouterAuthenticationFailedException,
          );
          const context = Reflect.get(Object(refusal), 'context');
          expect({
            message: Reflect.get(Object(refusal), 'message'),
            safeMessage: Reflect.get(Object(refusal), 'safeMessage'),
            provider: context?.provider,
            error: context?.error,
          }).toEqual({
            message: 'Auth Router authentication failed.',
            safeMessage: 'Auth Router authentication failed.',
            provider: 'github',
            error,
          });
        })(ctx),
    );

    it('should classify a wrapped unexpected error as internal/500, not client/401', async () => {
      mockExecutionContext = createMockExecutionContext('google');
      mockAuthRouterGuards = {
        google: new MockErrorGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

      try {
        await guardWithGuards.canActivate(mockExecutionContext);
        throw new Error('Expected AuthRouterAuthenticationFailedException');
      } catch (e) {
        expect(e).toBeInstanceOf(AuthRouterAuthenticationFailedException);
        expect((e as AuthRouterAuthenticationFailedException).httpStatus).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
        expect((e as AuthRouterAuthenticationFailedException).fault).toBe(
          'internal',
        );
      }
    });

    it(
      'should pass through an HttpException thrown by the delegated guard unwrapped',
      covers('AUTHN-SEC-046', async () => {
        mockExecutionContext = createMockExecutionContext('google');
        mockAuthRouterGuards = {
          google: new MockHttpExceptionGuard(),
        };

        const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

        await expect(
          guardWithGuards.canActivate(mockExecutionContext),
        ).rejects.toBeInstanceOf(UnauthorizedException);
      }),
    );
  });

  describe('canActivate - Exception Re-throwing', () => {
    it('should re-throw AuthRouterProviderMissingException without wrapping', async () => {
      mockExecutionContext = createMockExecutionContext();

      await expect(
        guard.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
    });

    it('should re-throw AuthRouterConfigNotAvailableException without wrapping', async () => {
      mockExecutionContext = createMockExecutionContext('google');

      const guardWithoutGuards = new AuthRouterGuard(
        null as unknown as Record<string, CanActivate>,
      );

      await expect(
        guardWithoutGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterConfigNotAvailableException);
    });

    it('should re-throw AuthRouterProviderNotSupportedException without wrapping', async () => {
      mockExecutionContext = createMockExecutionContext('unsupported');
      mockAuthRouterGuards = {
        google: new MockSuccessGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

      await expect(
        guardWithGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterProviderNotSupportedException);
    });

    it('should re-throw AuthRouterGuardInvalidException without wrapping', async () => {
      mockExecutionContext = createMockExecutionContext('google');
      mockAuthRouterGuards = {
        google: {
          canActivate: 'not a function',
        } as unknown as CanActivate,
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

      await expect(
        guardWithGuards.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterGuardInvalidException);
    });
  });

  describe('canActivate - Edge Cases', () => {
    it('should handle multiple providers in guards record correctly', async () => {
      mockExecutionContext = createMockExecutionContext('github');
      mockAuthRouterGuards = {
        google: new MockSuccessGuard(),
        github: new MockFailureGuard(),
        facebook: new MockSuccessGuard(),
      };

      const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);
      const result = await guardWithGuards.canActivate(mockExecutionContext);

      expect(result).toBe(false); // github guard returns false
    });

    it(
      'should handle provider name case sensitivity',
      covers('AUTHN-SEC-045', async () => {
        mockExecutionContext = createMockExecutionContext('Google');
        mockAuthRouterGuards = {
          google: new MockSuccessGuard(),
        };

        const guardWithGuards = new AuthRouterGuard(mockAuthRouterGuards);

        await expect(
          guardWithGuards.canActivate(mockExecutionContext),
        ).rejects.toBeInstanceOf(AuthRouterProviderNotSupportedException);
      }),
    );

    it('should handle empty provider name', async () => {
      mockExecutionContext = createMockExecutionContext('   ');

      await expect(
        guard.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
    });

    it('should handle whitespace-only provider name', async () => {
      mockExecutionContext = createMockExecutionContext('   ');

      await expect(
        guard.canActivate(mockExecutionContext),
      ).rejects.toBeInstanceOf(AuthRouterProviderMissingException);
    });
  });
});
