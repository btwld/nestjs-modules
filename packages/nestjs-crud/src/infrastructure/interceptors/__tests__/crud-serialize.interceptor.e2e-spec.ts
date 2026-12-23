import { covers } from '@tsyche/assurance-ledger/covers';
import { tap } from 'rxjs/operators';
import supertest from 'supertest';
import { z } from 'zod';

import {
  type ArgumentsHost,
  type CallHandler,
  Catch,
  Controller,
  type ExceptionFilter,
  type ExecutionContext,
  Get,
  type INestApplication,
  Injectable,
  Module,
  type NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { Test, type TestingModule } from '@nestjs/testing';

import {
  isPage,
  Operation,
  RuntimeException,
  withNamedComponent,
} from '@concepta/nestjs-core';

import { CrudModule } from '../../../crud.module.js';
import { CrudOperation } from '../../decorators/routes/crud-operation.decorator.js';
import { CrudResponseResource } from '../../decorators/routes/crud-response-resource.decorator.js';
import { CrudSerialize } from '../../decorators/routes/crud-serialize.decorator.js';
import { CrudSerializeInterceptor } from '../crud-serialize.interceptor.js';

const widgetSchema = withNamedComponent(
  z.object({ id: z.string(), name: z.string() }),
  'SerializerSpecWidget',
);

const gadgetSchema = withNamedComponent(
  z.object({ id: z.string(), title: z.string() }),
  'SerializerSpecGadget',
);

@Controller('widgets')
@CrudResponseResource(widgetSchema)
@CrudSerialize({})
@UseInterceptors(CrudSerializeInterceptor)
class WidgetsController {
  @Get('valid')
  valid() {
    return { id: '1', name: 'a', secret: 'strip-me' };
  }

  @Get('invalid')
  invalid() {
    // missing `name` — does not match widgetSchema
    return { id: '1' };
  }

  // shares the class-level `@CrudSerialize({})` metadata object with every
  // other handler above — only its response resource is overridden
  @Get('gadget')
  @CrudResponseResource(gadgetSchema)
  gadget() {
    return { id: '1', title: 'g' };
  }
}

@Controller('unshaped')
@CrudSerialize({})
@UseInterceptors(CrudSerializeInterceptor)
class UnshapedController {
  @Get()
  get() {
    return { id: '1', secret: 'never-sent' };
  }
}

@Module({
  imports: [CrudModule.forRoot({})],
  controllers: [WidgetsController, UnshapedController],
  providers: [],
})
class WidgetsModuleFixture {}

describe('CrudSerializeInterceptor schema path (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [WidgetsModuleFixture],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    return app ? await app.close() : undefined;
  });

  it(
    'shapes a valid response, stripping fields not in the schema',
    covers(['CRUD-SEC-019', 'CRUD-FEAT-024'], async () => {
      const res = await supertest(app.getHttpServer()).get('/widgets/valid');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ id: '1', name: 'a' });
    }),
  );

  it(
    'fails closed with a normalized 500 (not a raw Error) when the response does not match its schema',
    covers('CRUD-SEC-020', async () => {
      const res = await supertest(app.getHttpServer()).get('/widgets/invalid');

      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        statusCode: 500,
        message: 'The response could not be sent',
        error: 'Internal Server Error',
        errorCode: 'CRUD_ERROR',
      });
    }),
  );

  it(
    'refuses an object response with no response schema with a 500 instead of sending it',
    covers('CRUD-SEC-021', async () => {
      const res = await supertest(app.getHttpServer()).get('/unshaped');

      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        statusCode: 500,
        message: 'Internal Server Error',
        error: 'Internal Server Error',
        errorCode: 'CRUD_ERROR',
      });
    }),
  );

  it(
    'does not leak a resolved response resource across handlers sharing one class-level @CrudSerialize object',
    covers('CRUD-SEC-022', async () => {
      // resolves and (pre-fix) would mutate the shared class-level metadata
      // object with `resource: widgetSchema`
      const first = await supertest(app.getHttpServer()).get('/widgets/valid');
      expect(first.status).toBe(200);

      // this handler overrides the response resource at method level; if the
      // previous request's resolution had leaked into the shared object, this
      // would incorrectly serialize against widgetSchema instead of
      // gadgetSchema and fail closed with a 500
      const second = await supertest(app.getHttpServer()).get(
        '/widgets/gadget',
      );
      expect(second.status).toBe(200);
      expect(second.body).toEqual({ id: '1', title: 'g' });
    }),
  );
});

describe('CrudSerializeInterceptor page marking (e2e)', () => {
  const itemSchema = z.object({ id: z.string() });
  const pageSchema = z.object({
    data: z.array(itemSchema),
    count: z.number(),
    total: z.number(),
    page: z.number(),
    pageCount: z.number(),
    limit: z.number(),
  });
  const aPage = () => ({
    data: [{ id: '1' }],
    count: 1,
    total: 1,
    page: 1,
    pageCount: 1,
    limit: 10,
  });

  @Controller('pages')
  @CrudSerialize({ resource: itemSchema, paginated: pageSchema })
  @UseInterceptors(CrudSerializeInterceptor)
  class PagesController {
    @Get('list')
    @CrudOperation(Operation.List)
    list() {
      return aPage();
    }

    @Get('list-record')
    @CrudOperation(Operation.List)
    listRecord() {
      return { id: '1' };
    }

    @Get('read')
    @CrudOperation(Operation.Read)
    read() {
      return aPage();
    }

    @Get('custom')
    custom() {
      return aPage();
    }
  }

  /** Runs outside the route's interceptors, as an app-wide one does. */
  const seen: boolean[] = [];

  @Injectable()
  class PageWatcher implements NestInterceptor {
    intercept(_context: ExecutionContext, next: CallHandler) {
      return next.handle().pipe(
        tap((value: unknown) => {
          seen.push(isPage(value));
        }),
      );
    }
  }

  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [CrudModule.forRoot({})],
      controllers: [PagesController],
      providers: [{ provide: APP_INTERCEPTOR, useClass: PageWatcher }],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    seen.length = 0;
  });

  afterEach(() => app.close());

  it(
    'marks the paginated output of a list route as a page',
    covers('CRUD-INV-030', async () => {
      const res = await supertest(app.getHttpServer()).get('/pages/list');

      expect(res.body).toEqual(aPage());
      expect(seen).toEqual([true]);
    }),
  );

  it.for(['list-record', 'read', 'custom'])(
    'does not mark the output of /pages/%s',
    (route, ctx) =>
      covers('CRUD-INV-030', async (_ctx: unknown) => {
        await supertest(app.getHttpServer()).get(`/pages/${route}`);

        expect(seen).toEqual([false]);
      })(ctx),
  );
});

describe('CrudSerializeInterceptor schema failure under an app filter (e2e)', () => {
  const strictSchema = withNamedComponent(
    z.object({ id: z.string() }).strict(),
    'SerializerSpecStrict',
  );

  @Controller('strict')
  @CrudSerialize({ resource: strictSchema })
  @UseInterceptors(CrudSerializeInterceptor)
  class StrictController {
    @Get()
    get() {
      return { id: '1', hiddenColumnKey: 'x' };
    }
  }

  let caught: unknown;

  /** An app filter that sends what an exception says, as some apps do. */
  @Catch()
  class MessageFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
      caught = exception;
      const message = exception instanceof Error ? exception.message : '';
      const safeMessage =
        exception instanceof RuntimeException ? exception.safeMessage : '';
      host
        .switchToHttp()
        .getResponse<{
          status(code: number): { json(body: unknown): void };
        }>()
        .status(500)
        .json({ message, safeMessage });
    }
  }

  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [CrudModule.forRoot({})],
      controllers: [StrictController],
      providers: [{ provide: APP_FILTER, useClass: MessageFilter }],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(() => app.close());

  it(
    'keeps the schema’s issues out of the message and the safe message',
    covers('CRUD-SEC-020', async () => {
      const res = await supertest(app.getHttpServer()).get('/strict');

      expect(res.body).toEqual({
        message: 'Response failed schema validation',
        safeMessage: 'The response could not be sent',
      });
    }),
  );

  it(
    'is an internal fault whose original error holds the schema’s issues',
    covers('CRUD-SEC-020', async () => {
      caught = undefined;
      await supertest(app.getHttpServer()).get('/strict');

      expect(caught).toBeInstanceOf(RuntimeException);
      if (!(caught instanceof RuntimeException)) return;
      expect(caught.fault).toEqual('internal');
      expect(caught.context.originalError).toBeInstanceOf(Error);
      expect(String(caught.context.originalError?.message)).toContain(
        'hiddenColumnKey',
      );
    }),
  );
});
