# @concepta/nestjs-repository manifest lock

Generated from the manifest and the test results. Do not edit.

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
