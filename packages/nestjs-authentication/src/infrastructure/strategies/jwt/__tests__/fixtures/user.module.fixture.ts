import { Global, Module } from '@nestjs/common';

import { UserControllerFixtures } from './user.controller.fixture.js';

@Global()
@Module({
  controllers: [UserControllerFixtures],
})
export class UserModuleFixture {}
