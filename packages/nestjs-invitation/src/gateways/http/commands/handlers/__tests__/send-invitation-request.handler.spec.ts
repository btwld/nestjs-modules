import { createMockCommandBus } from '@concepta/nestjs-core/testing';

import { createMockCrudContext } from '../../../../../__tests__/helpers/mock.helpers.js';
import { SendInvitationRequest } from '../../impl/send-invitation.request.js';
import { SendInvitationRequestHandler } from '../send-invitation-request.handler.js';

describe(SendInvitationRequestHandler.name, () => {
  let commandBus: ReturnType<typeof createMockCommandBus>;
  let handler: SendInvitationRequestHandler;

  beforeEach(() => {
    commandBus = createMockCommandBus();
    handler = new SendInvitationRequestHandler(commandBus);
  });

  it('should dispatch SendInvitationCommand with the invitation id', async () => {
    commandBus.execute.mockResolvedValue(undefined);

    const context = createMockCrudContext({ params: { id: 'test-id' } });

    await handler.execute(new SendInvitationRequest(context));

    expect(commandBus.execute).toHaveBeenCalledTimes(1);
  });
});
