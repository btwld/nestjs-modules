import { Column, JoinColumn, ManyToOne } from 'typeorm';

import { CommonSqliteEntity } from '../../../sqlite/entities/common-sqlite.entity.js';

import { PostEntityFixture } from './post.entity.fixture.js';

/**
 * Versioned, with fields the class initializes, which TypeORM's constructor
 * puts on every row it builds:
 * - `status` — a column initialized to `'draft'`;
 * - `edited` — not a column at all;
 * - `post` — loaded eagerly and initialized to `null` by the class, so both
 *   come back when a versioned update re-reads the row.
 *
 * Two tables extend it, so one can be registered with eager results allowed
 * and one without.
 */
export abstract class NoteBaseEntityFixture extends CommonSqliteEntity {
  @Column({ type: 'varchar', nullable: true })
  body!: string | null;

  @Column({ type: 'varchar', nullable: true })
  postId!: string | null;

  @Column({ type: 'varchar', default: 'draft' })
  status: string = 'draft';

  edited = false;

  @ManyToOne(() => PostEntityFixture, { eager: true, nullable: true })
  @JoinColumn({ name: 'postId' })
  post: PostEntityFixture | null = null;
}
