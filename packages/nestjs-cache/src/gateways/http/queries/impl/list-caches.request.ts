import { CrudListQuery } from '@bitwild/nestjs-crud';

import { type CacheInterface } from '../../../../domain/interfaces/cache.interface.js';

export class ListCachesRequest extends CrudListQuery<CacheInterface> {}
