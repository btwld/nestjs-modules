import { type DataSourceOptions } from 'typeorm';

import { AuthorEntityFixture } from '../entity/author.entity.fixture.js';
import { CommentEntityFixture } from '../entity/comment.entity.fixture.js';
import { EagerNoteEntityFixture } from '../entity/eager-note.entity.fixture.js';
import { NoteEntityFixture } from '../entity/note.entity.fixture.js';
import { PostEntityFixture } from '../entity/post.entity.fixture.js';
import { ProfileEntityFixture } from '../entity/profile.entity.fixture.js';
import { TagEntityFixture } from '../entity/tag.entity.fixture.js';

export const relationOrmConfig: DataSourceOptions = {
  type: 'better-sqlite3',
  database: ':memory:',
  synchronize: true,
  entities: [
    AuthorEntityFixture,
    PostEntityFixture,
    TagEntityFixture,
    CommentEntityFixture,
    NoteEntityFixture,
    EagerNoteEntityFixture,
    ProfileEntityFixture,
  ],
};
