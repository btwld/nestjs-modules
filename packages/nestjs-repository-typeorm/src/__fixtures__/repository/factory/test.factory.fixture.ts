import { faker } from '@faker-js/faker';

import { Factory } from '@concepta/typeorm-seeding';

import { type TestEntityFixture } from '../entity/test.entity.fixture.js';

/**
 * Test factory
 */
export class TestFactoryFixture extends Factory<TestEntityFixture> {
  /**
   * Factory callback function.
   */
  protected async entity(user: TestEntityFixture): Promise<TestEntityFixture> {
    user.firstName = faker.person.firstName();
    user.lastName = faker.person.lastName();
    return user;
  }
}
