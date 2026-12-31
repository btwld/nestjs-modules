import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { CommonSqliteEntity } from '../../../sqlite/entities/common-sqlite.entity.js';

import { AuthorEntityFixture } from './author.entity.fixture.js';
import { PostEntityFixture } from './post.entity.fixture.js';

/**
 * `reviewer` has no foreign key column of its own, so TypeORM keeps the key
 * in the relation property. The repository refuses such an entity at
 * startup; it is here to pin how the adapter reports it, so specs read only
 * its metadata.
 */
@Entity()
export class CommentEntityFixture extends CommonSqliteEntity {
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

  @ManyToOne(() => AuthorEntityFixture, { nullable: true })
  @JoinColumn({ name: 'reviewerId' })
  reviewer?: AuthorEntityFixture | null;
}
