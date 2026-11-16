# @concepta/nestjs-repository manifest lock

Generated from the manifest and the test results. Do not edit.

## REPOSITORY-FEAT-001

- kind: FEAT · status: observed
- boundedBy: REPOSITORY-SEC-009, REPOSITORY-SEC-010
- statement: sha256:cfa989b9e506
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a relation the read did not join

## REPOSITORY-INV-001

- kind: INV · status: observed
- statement: sha256:d200096f6c6d
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > on an entity with no soft-delete column > should refuse restore before the adapter
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > on an entity with no soft-delete column > should refuse softDelete before the adapter

## REPOSITORY-INV-002

- kind: INV · status: observed
- statement: sha256:c384cf7a5971
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > a row passed without its version > should refuse update and replace without calling the adapter
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > an entity with no version column > should throw a usage RuntimeException when expectedVersion is supplied
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should pass a versionGuard when expectedVersion is supplied
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should reject without calling doDelete when expectedVersion mismatches
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > delete > should skip the versionGuard when expectedVersion is omitted
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > replace > should pass a versionGuard to doReplace even with no expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > replace > should reject without calling doReplace when expectedVersion mismatches
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > softDelete > should conflict rather than no-op on an already-soft-deleted entity with a stale expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should overwrite a caller-supplied versionGuard rather than honor it
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should pass a versionGuard to doUpdate even with no expectedVersion
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-expected-version.spec.ts › RepositoryAdapter expected version > update > should reject without calling doUpdate when expectedVersion mismatches

## REPOSITORY-INV-003

- kind: INV · status: observed
- statement: sha256:4d59a42f2652
- covers:
  - packages/nestjs-repository/src/cascade/__tests__/cascade.spec.ts › cascading without row scope > deletes no related row when a parent a deleteMany names is no longer stored

## REPOSITORY-INV-004

- kind: INV · status: observed
- statement: sha256:2d1e188b252d
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a count may take > hands the adapter only which rows match
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a count may take > hands the adapter only which rows match when a row scope resolver pages

## REPOSITORY-OVR-001

- kind: OVR · status: candidate
- statement: sha256:ca0fe06dbc20
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > refuses a relation loaded eagerly inside an unjoined relation
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > refuses an unjoined relation holding a value that is not a row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > refuses an unjoined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > returns a declared relation nobody joined, holding its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > with allowEagerRelations > still refuses a property that is not a relation

## REPOSITORY-SEC-001

- kind: SEC · status: candidate
- statement: sha256:31ef28059679
- covers:
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > a primary key that is also a join column > refuses a key supplied through the relation object
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses on replace a key sent through a relation object
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses on update a key sent through a relation object
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is refused on a write
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > accepts a date as a key value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > accepts binary as a key value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on create before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on createMany before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on replace before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on update before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > every write entry point > refuses on upsert before the adapter is reached
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > names the foreign key column to send instead
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > leaves off a property with no value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > never passes on a property inherited from the payload’s prototype
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > refuses a function in place of a column value
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > refuses a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses a one-to-many
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses a one-to-many as null
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an empty one-to-many
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an inverse relation
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an object in a foreign key column
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an object in a primary key column
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an owning relation as a bare key
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an owning relation as null
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > refuses an owning relation object

## REPOSITORY-SEC-002

- kind: SEC · status: candidate
- statement: sha256:f5d4fd4d60f9
- covers:
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a relation on the entity argument > is left out of replace
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a relation on the entity argument > is left out of update
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > delete hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > deleteMany hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > leaves off a property with no value, without mutating the caller
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > leaves out a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > refuses a function in a key column of the entity
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > refuses an object in a key column of the entity
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > restore hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › the delete family pins the row the entity argument names > softDelete hands the adapter no relation property
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before delete reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before deleteMany reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before restore reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a relation a row-scope resolver adds > is removed before softDelete reaches the adapter
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > adds nothing an entity class initializes to the target
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > only the entity’s own columns reach the adapter > reduces the row an update targets to its columns

## REPOSITORY-SEC-003

- kind: SEC · status: candidate
- statement: sha256:2ae3e0329c98
- covers:
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a hook that rewrites the primary key > is refused on replace, though the caller named no key
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a hook that rewrites the primary key > is refused on update, though the caller named no key
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a payload whose key changes between reads > writes on replace the key the check saw
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > a payload whose key changes between reads > writes on update the key the check saw
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > allows data that repeats the same primary key
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > compares a binary primary key by its bytes
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > compares a date primary key by its time
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses a replace whose data names a different row
  - packages/nestjs-repository/src/repository/__tests__/key-immutable.spec.ts › primary key immutability on update and replace > refuses an update whose data names a different row
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on replace
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on update
  - packages/nestjs-repository/src/repository/__tests__/relation-payload.spec.ts › relations in write payloads > a primary key a row-scope resolver changes > is refused on upsert

## REPOSITORY-SEC-004

- kind: SEC · status: candidate
- statement: sha256:0bfdfa2ce0e8
- covers:
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > a primary key that is also a join column > reads the key column
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > allows a create with no primary key, without reading
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > reads with withDeleted — a soft-deleted row still holds its key
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > refuses a create whose primary key already names a row
  - packages/nestjs-repository/src/repository/__tests__/create-guard.spec.ts › create guard > refuses through createMany, before anything is written

## REPOSITORY-SEC-005

- kind: SEC · status: candidate
- statement: sha256:d424ede12caa
- covers:
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should check the existing row with withDeleted: true
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should check the row a hook names, when the caller named a different key
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should check the row a hook names, when the caller named no key
  - packages/nestjs-repository/src/repository/__tests__/repository-adapter-soft-delete.spec.ts › RepositoryAdapter soft-deleted immutability > upsert > should reject when the existing row at the primary key is soft-deleted

## REPOSITORY-SEC-006

- kind: SEC · status: candidate
- statement: sha256:cfa62bc04660
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > checks what a row scope resolver returns
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on a relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on an unknown field
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a select of a relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a sort on a relation
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a filter on a field that is not a column of the relation
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a sort direction that is neither ascending nor descending
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a sort on a field that is not a column of the relation

## REPOSITORY-SEC-007

- kind: SEC · status: candidate
- statement: sha256:91e196a1a7f6
- covers:
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > count > refuses a sort on a to-many relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > find > refuses a sort on a to-many relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findAndCount > refuses a sort on a to-many relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on an unjoined relation nested in a compound
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a filter on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a join on an unknown relation
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a sort on a relation it does not join
  - packages/nestjs-repository/src/repository/__tests__/read-options.spec.ts › what a read may name > findOne > refuses a sort on a to-many relation

## REPOSITORY-SEC-008

- kind: SEC · status: candidate
- statement: sha256:36f3b3da0d5f
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses a filter too complex to translate, whatever the adapter
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a read may name about a joined relation > refuses an OR of more branches than the limit, as an AND that expands to them

## REPOSITORY-SEC-009

- kind: SEC · status: candidate
- statement: sha256:15ac46a18134
- covers:
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on create when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on createMany when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on delete when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on deleteMany when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on replace when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on restore when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on softDelete when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on update when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > a write result > is refused on upsert when it holds more than its columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined relation left off the row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined relation set to undefined
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a joined to-many relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > find > refuses a row holding a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined relation left off the row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined relation set to undefined
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a joined to-many relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findAndCount > refuses a row holding a property that is not a column
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined relation left off the row
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined relation set to undefined
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a joined to-many relation holding more than its own columns
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a relation the read did not join
  - packages/nestjs-repository/src/repository/__tests__/result-check.spec.ts › what a result may hold > findOne > refuses a row holding a property that is not a column

## REPOSITORY-SEC-010

- kind: SEC · status: candidate
- statement: sha256:70d38af32a79
- covers:
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > a junction an authority governs > should refuse at startup an eager entity with a relation through it
  - packages/nestjs-repository/src/authority/__tests__/authority-relations.spec.ts › authority over related rows > eager relations > should refuse at startup an eager entity with a relation into governed rows
  - packages/nestjs-repository/src/row-scope/__tests__/row-scope-binding.spec.ts › row scope startup checks > refuses to start when an entity allowing eager relations relates to a scoped one
