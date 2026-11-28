import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * The passcode `created` resolves to, or `null` when the OTP port refused it
 * for its rate limit (a 429): a send path then sends nothing and answers as
 * for an email no user has, so the limit tells the caller nothing about the
 * email. Any other failure is passed on.
 */
export async function withinRateLimit<T>(
  created: Promise<T>,
): Promise<T | null> {
  try {
    return await created;
  } catch (error) {
    if (
      error instanceof HttpException &&
      error.getStatus() === HttpStatus.TOO_MANY_REQUESTS
    ) {
      return null;
    }
    throw error;
  }
}
