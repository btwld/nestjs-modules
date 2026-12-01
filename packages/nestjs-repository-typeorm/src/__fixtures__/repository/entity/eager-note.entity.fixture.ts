import { Entity } from 'typeorm';

import { NoteBaseEntityFixture } from './note-base.entity.fixture.js';

/** A note, registered with eager results allowed. */
@Entity()
export class EagerNoteEntityFixture extends NoteBaseEntityFixture {}
