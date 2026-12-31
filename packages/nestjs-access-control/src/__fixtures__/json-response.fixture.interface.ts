import { type SentBodyFixtureInterface } from './sent-body.fixture.interface.js';

/** The response `MessageSendingFilterFixture` writes to. */
export interface JsonResponseFixtureInterface {
  json(body: SentBodyFixtureInterface): void;
}
