import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class AuthRouterFixtureGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    // Attach a mock user to the request for testing
    request.user = {
      id: 'fixture-user-allow',
      username: 'fixture-allow',
      email: 'fixture-allow@test.com',
      provider: 'google',
      roles: ['user'],
      isActive: true,
    };

    return true;
  }
}

/** A provider guard that fails unexpectedly, naming its internals. */
@Injectable()
export class AuthRouterBrokenFixtureGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    throw new Error('upstream token endpoint https://idp.internal timed out');
  }
}
