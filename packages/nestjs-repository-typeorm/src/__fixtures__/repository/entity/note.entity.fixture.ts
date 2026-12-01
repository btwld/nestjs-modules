import { Entity } from 'typeorm';

import { NoteBaseEntityFixture } from './note-base.entity.fixture.js';

/** A note, registered without eager results. */
@Entity()
export class NoteEntityFixture extends NoteBaseEntityFixture {}
