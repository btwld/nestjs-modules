import { covers } from '@tsyche/assurance-ledger/covers';
import { z } from 'zod';

import { Where } from '@concepta/nestjs-repository';

import { CrudController } from '../../decorators/controller/crud-controller.decorator.js';
import { CrudAllow } from '../../decorators/routes/crud-allow.decorator.js';
import { CrudExclude } from '../../decorators/routes/crud-exclude.decorator.js';
import { CrudFilter } from '../../decorators/routes/crud-filter.decorator.js';
import { CrudJoin } from '../../decorators/routes/crud-join.decorator.js';
import { CrudParams } from '../../decorators/routes/crud-params.decorator.js';
import { CrudRequestBodyBatch } from '../../decorators/routes/crud-request-body-batch.decorator.js';
import { CrudRequestBody } from '../../decorators/routes/crud-request-body.decorator.js';
import { CrudResponseResource } from '../../decorators/routes/crud-response-resource.decorator.js';
import { CrudReturnRestored } from '../../decorators/routes/crud-return-restored.decorator.js';
import { CrudValidate } from '../../decorators/routes/crud-validate.decorator.js';
import { CrudMetaview } from '../crud-metaview.service.js';

describe('CrudMetaview', () => {
  const metaview = new CrudMetaview();

  describe('getValidationOptions', () => {
    it('should resolve from handler then class when handler is provided', () => {
      @CrudValidate({ transform: true })
      class TestController {
        @CrudValidate({ validateCustomDecorators: true })
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getValidationOptions(TestController, handler);
      expect(result).toEqual({ validateCustomDecorators: true });
    });

    it('should fall back to class when handler has no metadata', () => {
      @CrudValidate({ transform: true })
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getValidationOptions(TestController, handler);
      expect(result).toEqual({ transform: true });
    });

    it('should resolve from target when handler is omitted', () => {
      @CrudValidate({ transform: true })
      class TestController {
        testMethod() {}
      }

      const result = metaview.getValidationOptions(TestController);
      expect(result).toEqual({ transform: true });
    });
  });

  describe('getRequestBodyBatch', () => {
    it('should resolve batch body type from method', () => {
      const batchSchema = z.object({});

      class TestController {
        @CrudRequestBodyBatch(batchSchema)
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getRequestBodyBatch(TestController, handler);
      expect(result).toBe(batchSchema);
    });

    it('should resolve batch body type from class', () => {
      const batchSchema = z.object({});

      @CrudRequestBodyBatch(batchSchema)
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getRequestBodyBatch(TestController, handler);
      expect(result).toBe(batchSchema);
    });

    it('should return undefined when not decorated', () => {
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getRequestBodyBatch(TestController, handler);
      expect(result).toBeUndefined();
    });
  });

  describe('getReturnRestored', () => {
    it('should return true when decorated', () => {
      @CrudReturnRestored(true)
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getReturnRestored(TestController, handler);
      expect(result).toBe(true);
    });

    it('should default to false when not decorated', () => {
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getReturnRestored(TestController, handler);
      expect(result).toBe(false);
    });
  });

  describe('getRequestBody', () => {
    it('should resolve body type from method', () => {
      const bodySchema = z.object({});

      class TestController {
        @CrudRequestBody(bodySchema)
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getRequestBody(TestController, handler);
      expect(result).toBe(bodySchema);
    });

    it('should return undefined when not decorated', () => {
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getRequestBody(TestController, handler);
      expect(result).toBeUndefined();
    });
  });

  describe('getResponseResource', () => {
    it('should resolve response type from method', () => {
      const resourceSchema = z.object({});

      class TestController {
        @CrudResponseResource(resourceSchema)
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getResponseResource(TestController, handler);
      expect(result).toBe(resourceSchema);
    });

    it('should return undefined when not decorated', () => {
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getResponseResource(TestController, handler);
      expect(result).toBeUndefined();
    });
  });

  describe('getContextOptions (params)', () => {
    it(
      'leaves params unset when nothing configures them, for the entity’s default',
      covers('CRUD-INV-025', () => {
        class TestController {
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.params).toBeUndefined();
      }),
    );

    it(
      'sets no params of its own under @CrudController without request.params',
      covers('CRUD-INV-025', () => {
        @CrudController({ path: 'test', entity: 'test' })
        class TestController {
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.params).toBeUndefined();
      }),
    );

    it(
      'keeps the params @CrudController is given',
      covers('CRUD-FEAT-033', () => {
        @CrudController({
          path: 'test',
          entity: 'test',
          request: {
            params: { slug: { field: 'slug', type: 'string', primary: true } },
          },
        })
        class TestController {
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.params).toEqual({
          slug: { field: 'slug', type: 'string', primary: true },
        });
      }),
    );

    it(
      'lets a method’s params replace the class’s',
      covers('CRUD-SEC-036', () => {
        @CrudParams({ id: { field: 'id', type: 'number', primary: true } })
        class TestController {
          @CrudParams({
            slug: { field: 'slug', type: 'string', primary: true },
          })
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.params).toEqual({
          slug: { field: 'slug', type: 'string', primary: true },
        });
      }),
    );
  });

  describe('getContextOptions (restrictions only combine)', () => {
    it(
      'intersects a method allow with the class allow',
      covers('CRUD-INV-024', () => {
        @CrudAllow(['id', 'name', 'views'])
        class TestController {
          @CrudAllow(['name', 'views', 'secret'])
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.query?.allow).toEqual(['name', 'views']);
      }),
    );

    it(
      'keeps a lone method or class allow as given',
      covers('CRUD-INV-024', () => {
        @CrudAllow(['id', 'name'])
        class ClassOnly {
          testMethod() {}
        }

        class MethodOnly {
          @CrudAllow(['name'])
          testMethod() {}
        }

        expect(
          metaview.getContextOptions(ClassOnly, ClassOnly.prototype.testMethod)
            .query?.allow,
        ).toEqual(['id', 'name']);
        expect(
          metaview.getContextOptions(
            MethodOnly,
            MethodOnly.prototype.testMethod,
          ).query?.allow,
        ).toEqual(['name']);
      }),
    );

    it(
      'unions a method exclude with the class exclude',
      covers('CRUD-INV-024', () => {
        @CrudExclude(['secret'])
        class TestController {
          @CrudExclude(['views'])
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.query?.exclude).toEqual(['views', 'secret']);
      }),
    );

    it(
      'ANDs a method filter list with the class filter list',
      covers('CRUD-INV-024', () => {
        @CrudFilter([Where.eq('isPublished', true)])
        class TestController {
          @CrudFilter([Where.gt('views', 1)])
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.query?.filter).toEqual([
          Where.gt('views', 1),
          Where.eq('isPublished', true),
        ]);
      }),
    );

    it(
      'ANDs a method filter in search form with a class filter list',
      covers('CRUD-INV-024', () => {
        @CrudFilter([Where.eq('isPublished', true)])
        class TestController {
          @CrudFilter({ views: { $gt: 1 } })
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.query?.filter).toEqual([
          Where.gt('views', 1),
          Where.eq('isPublished', true),
        ]);
      }),
    );

    it(
      'keeps a lone filter as given',
      covers('CRUD-INV-024', () => {
        @CrudFilter({ views: { $gt: 1 } })
        class TestController {
          testMethod() {}
        }

        const handler = TestController.prototype.testMethod;
        const result = metaview.getContextOptions(TestController, handler);
        expect(result.query?.filter).toEqual({ views: { $gt: 1 } });
      }),
    );
  });

  describe('getContextOptions (join)', () => {
    it('should resolve join from class decorator', () => {
      @CrudJoin([{ relation: 'posts' }])
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getContextOptions(TestController, handler);
      expect(result.query?.join).toEqual([{ relation: 'posts' }]);
    });

    it('should resolve join from method decorator', () => {
      class TestController {
        @CrudJoin([{ relation: 'profile' }])
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getContextOptions(TestController, handler);
      expect(result.query?.join).toEqual([{ relation: 'profile' }]);
    });

    it('should merge class and method join with deduplication by relation', () => {
      @CrudJoin([{ relation: 'posts' }, { relation: 'tags' }])
      class TestController {
        @CrudJoin([{ relation: 'posts' }])
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getContextOptions(TestController, handler);
      expect(result.query?.join).toEqual([
        { relation: 'posts' },
        { relation: 'tags' },
      ]);
    });

    it('should return undefined when not decorated', () => {
      class TestController {
        testMethod() {}
      }

      const handler = TestController.prototype.testMethod;
      const result = metaview.getContextOptions(TestController, handler);
      expect(result.query?.join).toBeUndefined();
    });
  });
});
