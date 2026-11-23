import { mock } from 'vitest-mock-extended';

import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
} from '@nestjs/common';

import { type JsonResponseFixtureInterface } from './json-response.fixture.interface.js';
import { type SentBodyFixtureInterface } from './sent-body.fixture.interface.js';

/**
 * An app's own exception filter that sends an exception's `message`, not
 * its `safeMessage`: an exception's message must be safe to send this way.
 */
@Catch(HttpException)
export class MessageSendingFilterFixture implements ExceptionFilter<HttpException> {
  catch(exception: HttpException, host: ArgumentsHost): void {
    host
      .switchToHttp()
      .getResponse<JsonResponseFixtureInterface>()
      .json({ statusCode: exception.getStatus(), message: exception.message });
  }
}

/** The body `MessageSendingFilterFixture` sends for `exception`. */
export function sentBody(exception: HttpException): SentBodyFixtureInterface {
  const sent: SentBodyFixtureInterface[] = [];
  const response: JsonResponseFixtureInterface = {
    json: (body) => sent.push(body),
  };
  const http = mock<ReturnType<ArgumentsHost['switchToHttp']>>();
  http.getResponse.mockReturnValue(response);
  const host = mock<ArgumentsHost>();
  host.switchToHttp.mockReturnValue(http);

  new MessageSendingFilterFixture().catch(exception, host);

  const [body] = sent;
  if (body === undefined) throw new Error('the filter sent nothing');
  return body;
}
