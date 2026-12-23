import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RepositoryModule } from '@concepta/nestjs-repository';

import { TypeOrmSqliteRepositoryModule } from '../../../sqlite/typeorm-sqlite-repository.module.js';
import { relationOrmConfig } from '../config/relation-ormconfig.fixture.js';
import {
  AUTHOR_ENTITY_TOKEN,
  COMMENT_ENTITY_TOKEN,
  EAGER_NOTE_ENTITY_TOKEN,
  NOTE_ENTITY_TOKEN,
  POST_ENTITY_TOKEN,
  PROFILE_ENTITY_TOKEN,
  TAG_ENTITY_TOKEN,
} from '../config/relation.constants.fixture.js';
import { AuthorEntityFixture } from '../entity/author.entity.fixture.js';
import { CommentEntityFixture } from '../entity/comment.entity.fixture.js';
import { EagerNoteEntityFixture } from '../entity/eager-note.entity.fixture.js';
import { NoteEntityFixture } from '../entity/note.entity.fixture.js';
import { PostEntityFixture } from '../entity/post.entity.fixture.js';
import { ProfileEntityFixture } from '../entity/profile.entity.fixture.js';
import { TagEntityFixture } from '../entity/tag.entity.fixture.js';

/**
 * The comment repository is built by the adapter alone, outside
 * `RepositoryModule.forRoot()`: the comment fixture pins how the adapter
 * reports a shape the repository refuses at startup. It is never bound, so a
 * spec reads only its metadata.
 */
@Module({
  imports: [
    TypeOrmModule.forRoot(relationOrmConfig),
    RepositoryModule.forRoot({
      adapters: [
        {
          adapter: TypeOrmSqliteRepositoryModule,
          entities: [
            { key: AUTHOR_ENTITY_TOKEN, entity: AuthorEntityFixture },
            { key: POST_ENTITY_TOKEN, entity: PostEntityFixture },
            { key: TAG_ENTITY_TOKEN, entity: TagEntityFixture },
            { key: PROFILE_ENTITY_TOKEN, entity: ProfileEntityFixture },
            { key: NOTE_ENTITY_TOKEN, entity: NoteEntityFixture },
            {
              key: EAGER_NOTE_ENTITY_TOKEN,
              entity: EagerNoteEntityFixture,
              allowEagerRelations: true,
            },
          ],
        },
      ],
    }),
    TypeOrmSqliteRepositoryModule.register([
      { key: COMMENT_ENTITY_TOKEN, entity: CommentEntityFixture },
    ]),
  ],
})
export class RelationAppModuleFixture {}
