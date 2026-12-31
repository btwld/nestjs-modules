import { CrudListHandler } from '@bitwild/nestjs-crud';

import { type CacheInterface } from '../../../../domain/interfaces/cache.interface.js';

export class ListCachesRequestHandler extends CrudListHandler<CacheInterface> {}
