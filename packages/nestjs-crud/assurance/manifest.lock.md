# @concepta/nestjs-crud manifest lock

Generated from the manifest and the test results. Do not edit.

## CRUD-FEAT-001

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-001, CRUD-SEC-004, CRUD-SEC-005, CRUD-SEC-007, CRUD-SEC-014
- statement: sha256:af2372f4acdf
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > List > GET /photo?limit=10

## CRUD-FEAT-002

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-001, CRUD-SEC-001, CRUD-SEC-004, CRUD-SEC-007
- statement: sha256:fb50ced49558
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > Read > GET /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > Read > GET /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > Read > GET /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > Read > GET /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > Read > GET /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > Read > GET /photo/:id

## CRUD-FEAT-003

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-003, CRUD-SEC-001, CRUD-SEC-016, CRUD-SEC-026
- statement: sha256:3791a4d8d26b
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > Create > POST /photo
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > Create > POST /photo
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > Create > POST /photo
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > Create > POST /photo
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > Create > POST /photo
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > Create > POST /photo

## CRUD-FEAT-004

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-004, CRUD-SEC-001, CRUD-SEC-016, CRUD-SEC-026
- statement: sha256:87cb949226ed
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > CreateBatch > POST /photo/bulk
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > CreateBatch > POST /photo/bulk
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > CreateBatch > POST /photo/bulk
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > CreateBatch > POST /photo/bulk
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > CreateBatch > POST /photo/bulk
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > CreateBatch > POST /photo/bulk

## CRUD-FEAT-005

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-001, CRUD-SEC-001, CRUD-SEC-016, CRUD-SEC-027
- statement: sha256:a5d5d3a7035f
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > Update > PATCH /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > Update > PATCH /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > Update > PATCH /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > Update > PATCH /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > Update > PATCH /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > Update > PATCH /photo/:id

## CRUD-FEAT-006

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-001, CRUD-SEC-016, CRUD-SEC-027
- statement: sha256:3ac01afbe53f
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > Replace > PUT /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > Replace > PUT /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > Replace > PUT /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > Replace > PUT /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > Replace > PUT /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > Replace > PUT /photo/:id

## CRUD-FEAT-007

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-001, CRUD-SEC-027
- statement: sha256:08117783b127
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > Delete (hard) > DELETE /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > Delete (hard) > DELETE /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > Delete (hard) > DELETE /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > Delete (hard) > DELETE /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > Delete (hard) > DELETE /photo/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > Delete (hard) > DELETE /photo/:id

## CRUD-FEAT-008

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-001, CRUD-SEC-027
- statement: sha256:b312a56be41b
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > SoftDelete > DELETE /photo/soft/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > SoftDelete > DELETE /photo/soft/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > SoftDelete > DELETE /photo/soft/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > SoftDelete > DELETE /photo/soft/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > SoftDelete > DELETE /photo/soft/:id
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > SoftDelete > DELETE /photo/soft/:id

## CRUD-FEAT-009

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-002, CRUD-SEC-001, CRUD-SEC-027
- statement: sha256:1e12c456ff10
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > Restore > PATCH /photo/restore/:id after soft delete
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > Restore > PATCH /photo/restore/:id after soft delete
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > Restore > PATCH /photo/restore/:id after soft delete
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > Restore > PATCH /photo/restore/:id after soft delete
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > Restore > PATCH /photo/restore/:id after soft delete
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > Restore > PATCH /photo/restore/:id after soft delete

## CRUD-FEAT-010

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-004, CRUD-SEC-008, CRUD-SEC-009, CRUD-SEC-010
- statement: sha256:a1253653da10
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #query filter > should return with filter and or, 1
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #query filter > should return with filter, 1

## CRUD-FEAT-011

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-028, CRUD-SEC-004, CRUD-SEC-011, CRUD-SEC-012
- statement: sha256:67750fd26a9a
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #search > should return with search, 1

## CRUD-FEAT-012

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-005
- statement: sha256:184218e037ea
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #sort > should sort by field

## CRUD-FEAT-013

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-013, CRUD-SEC-014
- statement: sha256:c1053ae3da53
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > List > GET /photo?limit=10&page=1
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > List > GET /photo?limit=10&page=1
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > List > GET /photo?limit=10&page=1
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > List > GET /photo?limit=10&page=1
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > List > GET /photo?limit=10&page=1
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > List > GET /photo?limit=10&page=1

## CRUD-FEAT-014

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-006, CRUD-SEC-007
- statement: sha256:5605c0e50cd0
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #field selection > should return only selected fields

## CRUD-FEAT-015

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-006, CRUD-SEC-007
- statement: sha256:82b3fb50c7ec
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #exclude and allow > should only return allowed fields in company list response

## CRUD-FEAT-016

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-007
- statement: sha256:d6608ca1dcdd
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #read field selection > should read only the selected columns, with the key and persisted columns

## CRUD-FEAT-017

- kind: FEAT · status: accepted · decidedIn: CRUD-DEC-003
- boundedBy: CRUD-SEC-013
- dependsOn: REPOSITORY-SEC-005
- statement: sha256:7f528dc87996
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #includeDeleted > should return soft-deleted companies when includeDeleted is set

## CRUD-FEAT-018

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-004, CRUD-SEC-012
- statement: sha256:8049c03ebf23
- covers:
  - packages/nestjs-crud/src/__tests__/b.query-params.spec.ts › #crud-typeorm > #query params > #query filter > should apply default @CrudFilter and exclude company 1

## CRUD-FEAT-019

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-004
- dependsOn: REPOSITORY-SEC-007
- statement: sha256:868328cee75c
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter relations (e2e) > list > should populate users with single join

## CRUD-FEAT-020

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-015, CRUD-SEC-016
- statement: sha256:10b7943192c9
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseParams > should set routeParams

## CRUD-FEAT-021

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-005, CRUD-INV-007, CRUD-INV-008
- statement: sha256:2a7267b84b01
- covers:
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > update with If-Match > should succeed and advance the ETag when If-Match matches

## CRUD-FEAT-022

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-006
- statement: sha256:a490b45ece45
- covers:
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > @CrudRequireVersion > should succeed when a valid If-Match is sent (controller-level, inherited by Update)

## CRUD-FEAT-023

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-009
- statement: sha256:ce0d6afd04ce
- covers:
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > reading a resource > should return ETag and a body carrying version on Read

## CRUD-FEAT-024

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-019, CRUD-SEC-020, CRUD-SEC-021, CRUD-SEC-022
- statement: sha256:74f1291727f7
- covers:
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated operation’s own request and response options > shapes a list by the operation’s own paginated schema
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated operation’s own request and response options > shapes a read by the operation’s own resource schema
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a hybrid entry’s params, resource and returnDeleted > shapes the read by the entry’s resource schema
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema path (e2e) > shapes a valid response, stripping fields not in the schema

## CRUD-FEAT-025

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-027
- statement: sha256:2cff7a32af29
- covers:
  - packages/nestjs-crud/src/infrastructure/schemas/__tests__/crud-create-batch.schema.spec.ts › createBatchSchema > accepts a bulk array of the item schema
  - packages/nestjs-crud/src/infrastructure/schemas/__tests__/crud-response-paginated.schema.spec.ts › paginatedSchema > accepts a paginated shape with an array of the item schema

## CRUD-FEAT-026

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-027
- statement: sha256:9bb16c0611e7
- covers:
  - packages/nestjs-crud/src/__tests__/c.basic-crud.spec.ts › #crud-typeorm > #basic crud > #softDelete > should restore and return entity (returnRestored=true)
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated controller’s returnDeleted and returnRestored > answers a delete with the row it removed
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated controller’s returnDeleted and returnRestored > answers a soft delete and a restore with the row
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated controller’s returnDeleted and returnRestored > lets an operation’s own returnDeleted: false win
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a hybrid entry’s params, resource and returnDeleted > answers the delete with the row it removed
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > delete > should return entity when returnDeleted is true
  - packages/nestjs-crud/src/infrastructure/decorators/controller/__tests__/crud-init-response-status.spec.ts › CrudInitResponseStatus on an inherited method > refuses a controller returnDeleted the inherited delete would need
  - packages/nestjs-crud/src/infrastructure/decorators/controller/__tests__/crud-init-response-status.spec.ts › CrudInitResponseStatus on an inherited method > refuses a controller returnRestored the inherited restore would need
  - packages/nestjs-crud/src/infrastructure/decorators/controller/__tests__/crud-init-response-status.spec.ts › CrudInitResponseStatus on an inherited method > sets the status on a method the class declares
  - packages/nestjs-crud/src/infrastructure/decorators/controller/__tests__/crud-init-response-status.spec.ts › CrudInitResponseStatus on an inherited method > starts when the inherited method already has the status

## CRUD-FEAT-027

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-011, CRUD-SEC-024
- statement: sha256:e19c2d138797
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > #interceptor > should parse crud param and custom param

## CRUD-FEAT-028

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-001, CRUD-SEC-002, CRUD-SEC-003
- statement: sha256:cbefe762326b
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > lets every request run without any policy
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > uses a registered module’s own policy when it gives one
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > the request policy its controllers run > runs the policy given to forFeature, instead of the root one
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > the request policy its controllers run > with no policy anywhere > lets every request run and warns once at startup

## CRUD-FEAT-029

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-012, CRUD-SEC-001
- statement: sha256:099d1d66ee19
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > List > GET /photo?limit=10

## CRUD-FEAT-030

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-003
- statement: sha256:1e0fe7d7f2ac
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > uses the root policy in a module registering CRUD without one
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > the request policy its controllers run > runs the root policy when forFeature gives none
  - packages/nestjs-crud/src/__tests__/crud.module.spec.ts › CrudModule > forRoot > providers should be loaded
  - packages/nestjs-crud/src/__tests__/crud.module.spec.ts › CrudModule > forRootAsync > providers should be loaded
  - packages/nestjs-crud/src/__tests__/crud.module.spec.ts › CrudModule > register > providers should be loaded
  - packages/nestjs-crud/src/__tests__/crud.module.spec.ts › CrudModule > registerAsync > providers should be loaded

## CRUD-FEAT-031

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-025
- statement: sha256:daea40d28222
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > List > GET /photo?limit=10

## CRUD-FEAT-032

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-014, CRUD-INV-015, CRUD-INV-016, CRUD-INV-017
- statement: sha256:11f99d97faa0
- covers:
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Generated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Pre-decorated') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CCB Subclass') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('CQRS Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('Operation Resolver') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/__tests__/crud.operations.e2e-spec.ts › CRUD Operations ('forFeature') > List > GET /photo?limit=10
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > build() - Path 3: Hybrid > should augment existing methods and add new ones
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > setExtras() > should apply options transform during build

## CRUD-FEAT-033

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-025
- statement: sha256:10060893a53b
- covers:
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > dispatches through its resolver
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > names the route’s query class after its name
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > reads through its adapter
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > serves the controller at its path, reading its entity
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > serves the controller only for its host
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > shapes a read by its response resource schema
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own CRUD controller options (e2e) > validates a body by its request body schema
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own Nest controller options (e2e) > a durable controller > is built once for each tenant
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own Nest controller options (e2e) > builds a request-scoped controller for each call
  - packages/nestjs-crud/src/__tests__/crud-controller-options.e2e-spec.ts › @CrudController’s own Nest controller options (e2e) > serves the controller at its version

## CRUD-FEAT-034

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-016
- statement: sha256:5ade6043057f
- covers:
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > custom schema override in operations > should use custom command handler for update

## CRUD-FEAT-035

- kind: FEAT · status: observed
- boundedBy: CRUD-INV-020
- statement: sha256:cd45674a3396
- covers:
  - packages/nestjs-crud/src/__tests__/swagger-request-body.spec.ts › CrudApiBody carries ApiBodyOptions through to the resolved body (#api.body) > operation-level schema present > documents both the schema and the api.body overrides
  - packages/nestjs-crud/src/__tests__/swagger.spec.ts › CrudModule swagger document > response schemas > Read 200 references Photo

## CRUD-FEAT-036

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-024
- statement: sha256:45864841ad7d
- covers:
  - packages/nestjs-crud/src/__tests__/crud-spec.factory.spec.ts › CrudSpec factory > operation group shortcuts > CrudSpec.isMutation() > should match SoftDelete operation

## CRUD-FEAT-037

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-025
- statement: sha256:eb2a053355d8
- covers:
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > 100% configuration (generated controller) > should create adapter provider

## CRUD-FEAT-038

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-026
- statement: sha256:9cac49e001ef
- covers:
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > custom schema override in operations > should reject data exceeding custom schema constraints

## CRUD-FEAT-039

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-008, CRUD-SEC-011, CRUD-SEC-013
- statement: sha256:b4000549e361
- covers:
  - packages/nestjs-crud/src/infrastructure/decorators/params/__tests__/crud-query-params.decorator.e2e-spec.ts › #crud CrudQueryParams (decoupled from CrudController) > should parse a valid query string on a bare hand-written route

## CRUD-FEAT-040

- kind: FEAT · status: observed
- statement: sha256:407d5756948a
- covers:
  - packages/nestjs-crud/src/__tests__/crud-optional-cqrs.spec.ts › @nestjs/cqrs in the CRUD package > is imported only by the CQRS resolver
  - packages/nestjs-crud/src/__tests__/crud-optional-cqrs.spec.ts › @nestjs/cqrs in the CRUD package > is reached through the ./optional/cqrs entry point, which exports CrudCqrsResolver

## CRUD-FEAT-041

- kind: FEAT · status: observed
- boundedBy: CRUD-SEC-003
- statement: sha256:b003bcde30c9
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > the warning when no policy is set anywhere > does not warn when a policy is given: 'allow-all given on purpose'
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > the warning when no policy is set anywhere > does not warn when a policy is given: 'forRoot gives one'
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > the warning when no policy is set anywhere > does not warn when a policy is given: 'register gives one'
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > the warning when no policy is set anywhere > warns once at startup: 'forRoot alone'
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > the warning when no policy is set anywhere > warns once at startup: 'forRoot and register'
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > the warning when no policy is set anywhere > warns once at startup: 'register alone'
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > the request policy its controllers run > with no policy anywhere > lets every request run and warns once at startup

## CRUD-INV-001

- kind: INV · status: observed
- statement: sha256:f05ee8d09709
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > read > should throw NotFoundException when not found
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > update > should throw NotFoundException when entity not found

## CRUD-INV-002

- kind: INV · status: observed
- dependsOn: REPOSITORY-SEC-039
- statement: sha256:032684fa6ce5
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > restore > should clear dateDeleted in database

## CRUD-INV-003

- kind: INV · status: observed
- statement: sha256:2870e73f728f
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > create > should throw BadRequestException for null dto

## CRUD-INV-004

- kind: INV · status: observed
- statement: sha256:9676af744366
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > createBatch > should refuse [{"firstName":"Alice"},"Bob"], writing nothing, when any item is not an object
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > createBatch > should refuse [{"firstName":"Alice"},null], writing nothing, when any item is not an object
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > createBatch > should throw BadRequestException for empty bulk
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > createBatch > should throw BadRequestException for null dto
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.e2e-spec.ts › CrudAdapter (e2e) > createBatch > should throw BadRequestException when all items are invalid

## CRUD-INV-005

- kind: INV · status: observed
- statement: sha256:51e6a46bdaa6
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > If-Match precondition parsing > should never compute precondition on a read route, even with a header sent
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > If-Match precondition parsing > should reject "3", "4" with 400 (fails parsing)
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > If-Match precondition parsing > should reject "abc" with 400 (fails parsing)
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > If-Match precondition parsing > should reject 3 with 400 (fails parsing)
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > If-Match precondition parsing > should reject W/"3" with 400 (fails parsing)

## CRUD-INV-006

- kind: INV · status: observed
- statement: sha256:09da1405a0f1
- covers:
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > @CrudRequireVersion > should reject with 428 on Delete (controller-level, inherited)
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > @CrudRequireVersion > should reject with 428 when If-Match: * is sent — it states no version
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > @CrudRequireVersion > should reject with 428 when no If-Match is sent (controller-level, inherited by Update)

## CRUD-INV-007

- kind: INV · status: observed
- statement: sha256:07c7b1112adc
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-context.interceptor.e2e-spec.ts › #crud > If-Match precondition parsing > should reject a well-formed "3" with 400 (parses fine, but no version column)

## CRUD-INV-008

- kind: INV · status: observed
- dependsOn: REPOSITORY-FEAT-033, REPOSITORY-INV-002
- statement: sha256:5165b9c97b9d
- covers:
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > delete and soft-delete with a stale If-Match > should reject DELETE with a stale If-Match
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > delete and soft-delete with a stale If-Match > should reject soft-delete with a stale If-Match
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > update with If-Match > should reproduce the #472 timeline: a concurrent write invalidates the first client's stale If-Match

## CRUD-INV-009

- kind: INV · status: observed
- statement: sha256:a13ce2bb5b10
- covers:
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > reading a resource > should carry version per item and no strong ETag on List
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > reading a resource > should omit the strong ETag when the response is narrowed with select
  - packages/nestjs-crud/src/__tests__/optimistic-locking.e2e-spec.ts › optimistic locking (If-Match / ETag) > reading a resource > should return ETag and a body carrying version on Read

## CRUD-INV-010

- kind: INV · status: observed
- statement: sha256:a320f9c8b252
- covers:
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › the CRUD context (e2e) > a failure while it is built > that is an HTTP exception passes unchanged
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › the CRUD context (e2e) > a failure while it is built > that is not an HTTP exception is a 500 CRUD_CONTEXT_ERROR

## CRUD-INV-011

- kind: INV · status: observed
- statement: sha256:222e7e6b2f55
- covers:
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › the CRUD context (e2e) > is attached > not to a CRUD operation on a controller with no entity
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › the CRUD context (e2e) > is attached > not to a handler with no CRUD operation
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › the CRUD context (e2e) > is attached > to a CRUD operation on a controller with an entity

## CRUD-INV-012

- kind: INV · status: observed
- statement: sha256:fb5fe3ef9205
- covers:
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › a route with no query configured (e2e) > fails in 'the CQRS resolver' before the request policy is asked
  - packages/nestjs-crud/src/__tests__/crud-context-and-resolvers.e2e-spec.ts › a route with no query configured (e2e) > fails in 'the operation resolver' before the request policy is asked

## CRUD-INV-013

- kind: INV · status: observed
- statement: sha256:b61dc57cbe98
- covers:
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudAdapter' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudAdapter' on a 'method' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudAdapter' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudAllow' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudAllow' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiBody' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiBody' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiBody' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiParam' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiParam' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiParam' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiQuery' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiQuery' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiQuery' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiResponse' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiResponse' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudApiResponse' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudBody' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudBody' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudBody' on a 'method' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudCommand' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudCommand' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudCommand' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudCommandHandler' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudCommandHandler' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudCommandHandler' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudEntity' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudEntity' on a 'method' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudEntity' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudExclude' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudExclude' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudFilter' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudFilter' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudJoin' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudJoin' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudLimit' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudLimit' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudMaxLimit' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudMaxLimit' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudName' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudName' on a 'method' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudName' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudOperation' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudOperation' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudOperation' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudParams' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudParams' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudPersist' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudPersist' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudQuery' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudQuery' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudQuery' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudQueryHandler' on a 'class' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudQueryHandler' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudQueryHandler' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudRequestBody' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudRequestBody' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudRequestBodyBatch' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudRequestBodyBatch' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudRequireVersion' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudRequireVersion' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResolver' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResolver' on a 'method' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResolver' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResponsePaginated' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResponsePaginated' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResponseResource' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudResponseResource' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudReturnDeleted' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudReturnDeleted' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudReturnRestored' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudReturnRestored' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudSerialize' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudSerialize' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudSort' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudSort' on a 'parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudValidate' on a 'constructor parameter' is refused
  - packages/nestjs-crud/src/__tests__/crud-decorator-refusals.spec.ts › a CRUD metadata decorator in the wrong place > 'CrudValidate' on a 'parameter' is refused

## CRUD-INV-014

- kind: INV · status: observed
- statement: sha256:f48acddc203a
- covers:
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > build() - Path 1: Pre-decorated class > should throw when entity metadata is missing
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > build() - Path 3: Hybrid > should throw when entity metadata is missing

## CRUD-INV-015

- kind: INV · status: observed
- statement: sha256:8ded53338fb5
- covers:
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > build() - Path 1: Pre-decorated class > should throw when @CrudEntity is applied without @CrudController

## CRUD-INV-016

- kind: INV · status: observed
- statement: sha256:0c20b7a63875
- covers:
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > validateOperations() > should throw on duplicate method names

## CRUD-INV-017

- kind: INV · status: observed
- statement: sha256:b87c81a50fd0
- covers:
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > build() - Path 3: Hybrid > should throw when method exists with mismatched operation

## CRUD-INV-018

- kind: INV · status: observed
- statement: sha256:9f37ae688024
- covers:
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › ConfigurableCrudBuilder options > with neither a class nor operations ('no operations') are refused
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › ConfigurableCrudBuilder options > with neither a class nor operations ('operations that are not an array') are refused

## CRUD-INV-019

- kind: INV · status: observed
- statement: sha256:71f79c4072a6
- covers:
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a command handler with neither a clas…'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a command on a controller with no ent…'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a command with neither a class nor a …'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a command with no handler options'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a query handler with neither a class …'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a query with neither a class nor a te…'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudInit > refuses 'a query with no handler options'

## CRUD-INV-020

- kind: INV · status: observed
- statement: sha256:76ed7bbb2e2d
- covers:
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › a schema without the JSON Schema bridge > as a request body schema is refused when the decorators are applied
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › a schema without the JSON Schema bridge > as a response schema is refused when the decorators are applied

## CRUD-INV-021

- kind: INV · status: observed
- statement: sha256:b14f887d3b0d
- covers:
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudApiOperation > refuses a property the target does not own

## CRUD-INV-022

- kind: INV · status: observed
- statement: sha256:f06738b94a90
- covers:
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudBody > refuses 'a property that holds a value'
  - packages/nestjs-crud/src/__tests__/crud-startup-refusals.spec.ts › CrudBody > refuses 'a property the target does not have'

## CRUD-INV-023

- kind: INV · status: observed
- statement: sha256:a8b5432dccc4
- covers:
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metadata.service.spec.ts › CrudMetadata > deduplicateByProperty - error handling > should throw TypeError when array contains non-object items

## CRUD-INV-024

- kind: INV · status: candidate
- statement: sha256:84ecfaec07e2
- covers:
  - packages/nestjs-crud/src/__tests__/crud-route-restrictions-combine.e2e-spec.ts › a method’s route restrictions combine with the controller’s > keeps the controller filter under the method filter
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (restrictions only combine) > ANDs a method filter in search form with a class filter list
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (restrictions only combine) > ANDs a method filter list with the class filter list
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (restrictions only combine) > intersects a method allow with the class allow
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (restrictions only combine) > keeps a lone filter as given
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (restrictions only combine) > keeps a lone method or class allow as given
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (restrictions only combine) > unions a method exclude with the class exclude

## CRUD-INV-025

- kind: INV · status: candidate
- statement: sha256:0518c4fd1348
- covers:
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (params) > uses a number id param when nothing configures params
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (params) > uses a string id param under @CrudController without request.params

## CRUD-INV-026

- kind: INV · status: observed
- dependsOn: REPOSITORY-SEC-081
- statement: sha256:c673240bfe71
- covers:
  - packages/nestjs-crud/src/__tests__/crud-generated-transactional.e2e-spec.ts › a generated controller with transactional set (e2e) > runs 'a read' in its own setting’s scope
  - packages/nestjs-crud/src/__tests__/crud-generated-transactional.e2e-spec.ts › a generated controller with transactional set (e2e) > runs 'a write' in its own setting’s scope
  - packages/nestjs-crud/src/__tests__/crud-generated-transactional.e2e-spec.ts › a generated controller with transactional set (e2e) > runs 'its list' in no scope
  - packages/nestjs-crud/src/__tests__/crud-generated-transactional.e2e-spec.ts › a generated controller with transactional set (e2e) > runs 'its read' in no scope
  - packages/nestjs-crud/src/__tests__/crud-generated-transactional.e2e-spec.ts › a generated controller with transactional set (e2e) > runs a write in the controller’s scope

## CRUD-INV-027

- kind: INV · status: observed
- statement: sha256:65fab61beff9
- covers:
  - packages/nestjs-crud/src/infrastructure/schemas/__tests__/crud-create-batch.schema.spec.ts › createBatchSchema > rejects an empty bulk array (matching legacy @ArrayNotEmpty())
  - packages/nestjs-crud/src/infrastructure/schemas/__tests__/crud-response-paginated.schema.spec.ts › paginatedSchema > rejects an item that does not match the item schema
  - packages/nestjs-crud/src/infrastructure/schemas/__tests__/crud-response-paginated.schema.spec.ts › paginatedSchema > strips unknown keys

## CRUD-INV-028

- kind: INV · status: observed
- statement: sha256:875f88133a48
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parse search > should suppress filter and or when search is present

## CRUD-INV-029

- kind: INV · status: accepted · decidedIn: CRUD-DEC-010
- dependsOn: REPOSITORY-SEC-015
- statement: sha256:4225319cbc83
- covers:
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'delete': is refused by the read it makes first, and writes nothing
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'replace': is refused by the read it makes first, and writes nothing
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'restore with returnRestored': is refused by the read it makes first, and writes nothing
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'restore': is refused by the read it makes first, and writes nothing
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'softDelete with returnDeleted': is refused by the read it makes first, and writes nothing
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'softDelete': is refused by the read it makes first, and writes nothing
  - packages/nestjs-crud/src/__tests__/crud-write-needs-read.e2e-spec.ts › a CRUD write by an actor who may not read > 'update': is refused by the read it makes first, and writes nothing

## CRUD-INV-030

- kind: INV · status: observed
- statement: sha256:633a3a785c68
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor page marking (e2e) > does not mark the output of /pages/custom
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor page marking (e2e) > does not mark the output of /pages/list-record
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor page marking (e2e) > does not mark the output of /pages/read
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor page marking (e2e) > marks the paginated output of a list route as a page

## CRUD-INV-031

- kind: INV · status: observed
- statement: sha256:ba5461c8eb77
- covers:
  - packages/nestjs-crud/src/__tests__/crud-response-paths.e2e-spec.ts › the response paths a CRUD request carries (e2e) > are the fields of one record the route sends: GET /plain
  - packages/nestjs-crud/src/__tests__/crud-response-paths.e2e-spec.ts › the response paths a CRUD request carries (e2e) > are the fields of one record the route sends: GET /plain/00000000-0000-0000-0000-000000000000
  - packages/nestjs-crud/src/__tests__/crud-response-paths.e2e-spec.ts › the response paths a CRUD request carries (e2e) > are undefined when the response schema transforms the record
  - packages/nestjs-crud/src/__tests__/crud-response-paths.e2e-spec.ts › the response paths a CRUD request carries (e2e) > cannot be changed by code that runs before the policy
  - packages/nestjs-crud/src/__tests__/crud-response-paths.e2e-spec.ts › the response paths a CRUD request carries (e2e) > follow an operation’s own serialization schema

## CRUD-INV-032

- kind: INV · status: observed
- statement: sha256:cd927d69fcc2
- covers:
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'that is not JSON' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'that is not an object' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with $and beside other keys' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with a non-array $and' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with a non-array $or' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with an $in not given an array' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with an $nin not given an array' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with an empty operator object' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with an unknown operator beside a kno…' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with an unknown operator in a nested …' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > 'with an unknown operator' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > with a between condition given 'one value' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > with a between condition given 'three values' is refused with 400 CRUD_QUERY_PARSER_ERROR

## CRUD-OVR-001

- kind: OVR · status: accepted · decidedIn: CRUD-DEC-020
- statement: sha256:1778162d54d4
- covers:
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > lists every row on a route that opts out, under the default
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > lists every row when forRoot opts out
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with forRoot and register() together > with forRoot setting false, 'forRoot first', every list is uncapped
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with forRoot and register() together > with forRoot setting false, 'register first', every list is uncapped

## CRUD-SEC-001

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-002
- statement: sha256:9c9a680fb8d7
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'create': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'createBatch': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'delete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'list': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'read': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'replace': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'restore': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'softDelete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'update': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'create': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'createBatch': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'delete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'list': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'read': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'replace': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'restore': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'softDelete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'update': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'create': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'createBatch': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'delete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'list': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'read': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'replace': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'restore': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'softDelete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'update': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'create': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'createBatch': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'delete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'list': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'read': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'replace': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'restore': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'softDelete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'update': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'create': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'createBatch': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'delete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'list': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'read': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'replace': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'restore': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'softDelete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'update': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'create': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'createBatch': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'delete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'list': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'read': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'replace': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'restore': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'softDelete': a refusal stops it before anything runs
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'update': a refusal stops it before anything runs

## CRUD-SEC-002

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-002
- statement: sha256:f8f2c503119e
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'create': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'createBatch': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'delete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'list': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'read': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'replace': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'restore': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'softDelete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'update': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'create': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'createBatch': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'delete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'list': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'read': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'replace': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'restore': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'softDelete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'update': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'create': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'createBatch': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'delete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'list': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'read': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'replace': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'restore': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'softDelete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'update': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'create': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'createBatch': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'delete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'list': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'read': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'replace': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'restore': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'softDelete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'update': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'create': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'createBatch': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'delete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'list': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'read': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'replace': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'restore': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'softDelete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'update': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'create': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'createBatch': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'delete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'list': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'read': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'replace': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'restore': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'softDelete': asks the policy, with the CRUD context and the body
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'update': asks the policy, with the CRUD context and the body

## CRUD-SEC-003

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-009
- statement: sha256:d29ac3cd8ba4
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > uses a registered module’s own policy when it gives one
  - packages/nestjs-crud/src/__tests__/crud-request-policy.module.spec.ts › CRUD request policy registration > uses the root policy in a module registering CRUD without one
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > the request policy its controllers run > runs the policy given to forFeature, instead of the root one
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > the request policy its controllers run > runs the root policy when forFeature gives none

## CRUD-SEC-004

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-001
- dependsOn: REPOSITORY-SEC-006, REPOSITORY-SEC-007, REPOSITORY-SEC-020
- statement: sha256:e40a61ea0d99
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > validateWhereFields > should skip validation for relation-tagged condition
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > validateWhereFields > should throw for invalid root entity field
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > validateWhereFields > should validate compound clause recursively

## CRUD-SEC-005

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-001
- dependsOn: REPOSITORY-SEC-006, REPOSITORY-SEC-007
- statement: sha256:682133aabf8f
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > buildFindOptions > should refuse a sort field that is not a column
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > list > should refuse an unknown sort field before the repository is called

## CRUD-SEC-006

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-001
- dependsOn: REPOSITORY-SEC-020, REPOSITORY-SEC-022
- statement: sha256:1924369ef1f9
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > getSelectFields > should leave out a column the route does not allow
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > getSelectFields > should refuse a field that is not a column

## CRUD-SEC-007

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-005
- dependsOn: REPOSITORY-FEAT-031, REPOSITORY-SEC-009, REPOSITORY-SEC-020, REPOSITORY-SEC-022
- statement: sha256:cfc9a84a8092
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > buildFindOptions > should leave the route’s columns to the repository to narrow when the caller selects none
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > buildFindOptions > should select what the caller asks for, which the repository checks strictly

## CRUD-SEC-008

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-004
- statement: sha256:13d12b34fb73
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should throw an error, 1

## CRUD-SEC-009

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-004
- statement: sha256:130a5f68ffed
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should throw an error, 2

## CRUD-SEC-010

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-001
- statement: sha256:dd46f0932b48
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should refuse 'filter' field '.name': not relation.field
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should refuse 'filter' field 'bar.': not relation.field
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should refuse 'filter' field 'bar.name.foo': not relation.field
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should refuse 'or' field '.name': not relation.field
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should refuse 'or' field 'bar.': not relation.field
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > should refuse 'or' field 'bar.name.foo': not relation.field

## CRUD-SEC-011

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-004
- statement: sha256:30968fa5bb4f
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parse search > should throw an error, 1
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parse search > should throw an error, 2

## CRUD-SEC-012

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-004
- statement: sha256:e9f1ef9bc63d
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > validation errors > should throw CrudQueryParserException for $between with single element
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > validation errors > should throw CrudQueryParserException for $in with non-array value

## CRUD-SEC-013

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-022
- statement: sha256:30a43a7857fe
- covers:
  - packages/nestjs-crud/src/__tests__/crud-numeric-query-params.e2e-spec.ts › numeric query parameters (e2e) > refuses a 'includeDeleted' that is not a number
  - packages/nestjs-crud/src/__tests__/crud-numeric-query-params.e2e-spec.ts › numeric query parameters (e2e) > refuses a 'limit' that is not a number
  - packages/nestjs-crud/src/__tests__/crud-numeric-query-params.e2e-spec.ts › numeric query parameters (e2e) > refuses a 'offset' that is not a number
  - packages/nestjs-crud/src/__tests__/crud-numeric-query-params.e2e-spec.ts › numeric query parameters (e2e) > refuses a 'page' that is not a number
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse limit > should throw an error

## CRUD-SEC-014

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-005
- statement: sha256:d7cc01da207d
- covers:
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > takes the route’s own maxLimit over the default
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > getTake > should cap query.limit to maxLimit
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > getTake > should return maxLimit when no query.limit and no options.limit
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > getTake > should take a query.limit of 0 as no limit given

## CRUD-SEC-015

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-011
- statement: sha256:723efee7fee4
- covers:
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseParams > refuses a path param that says disabled but has no field or type
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseParams > should throw an error, 1

## CRUD-SEC-016

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-011
- dependsOn: REPOSITORY-SEC-001, REPOSITORY-SEC-024
- statement: sha256:83a259fa20b1
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > buildWhere > should convert single param to eq condition
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > prepareEntityBeforeSave > should apply matching route params over the dto
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseParams > pins a path param whose options still say disabled

## CRUD-SEC-017

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-004
- statement: sha256:c60e99c3899b
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > caller text in refusal messages > should sanitize 'a filter field' it echoes
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > caller text in refusal messages > should sanitize 'a select field' it echoes
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > caller text in refusal messages > should sanitize 'a sort field' it echoes
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > caller text in refusal messages > should sanitize 'an array filter value' it echoes
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-precondition.parser.spec.ts › parseIfMatch > should sanitize the header value it echoes
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should keep at most 100 characters
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'NUL'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'ampersand'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'backtick'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'carriage return'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'control U+009F'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'delete'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'double quote'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'escape'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'greater-than'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'less-than'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'line feed'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'line separator'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'next line'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'paragraph separator'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'single quote'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'tab'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/validation.spec.ts › sanitizeForMessage > should remove 'unit separator'

## CRUD-SEC-018

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-007
- statement: sha256:2f9853027942
- covers:
  - packages/nestjs-crud/src/application/queries/handlers/__tests__/crud-list.handler.spec.ts › CrudListHandler > execute > should re-throw HttpException as-is
  - packages/nestjs-crud/src/application/queries/handlers/__tests__/crud-list.handler.spec.ts › CrudListHandler > execute > should wrap non-Http errors in CrudQueryException

## CRUD-SEC-019

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-007
- statement: sha256:2d762cd27468
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema path (e2e) > shapes a valid response, stripping fields not in the schema

## CRUD-SEC-020

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-012
- statement: sha256:0ae7c1b1e75c
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema failure under an app filter (e2e) > is an internal fault whose original error holds the schema’s issues
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema failure under an app filter (e2e) > keeps the schema’s issues out of the message and the safe message
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema path (e2e) > fails closed with a normalized 500 (not a raw Error) when the response does not match its schema

## CRUD-SEC-021

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-007
- statement: sha256:eabd40a12e6e
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema path (e2e) > refuses an object response with no response schema with a 500 instead of sending it

## CRUD-SEC-022

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-007
- statement: sha256:1075a0bf7df7
- covers:
  - packages/nestjs-crud/src/infrastructure/interceptors/__tests__/crud-serialize.interceptor.e2e-spec.ts › CrudSerializeInterceptor schema path (e2e) > does not leak a resolved response resource across handlers sharing one class-level @CrudSerialize object

## CRUD-SEC-023

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-008
- dependsOn: REPOSITORY-SEC-015, REPOSITORY-SEC-016, REPOSITORY-SEC-041
- statement: sha256:94459d817544
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'create': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'createBatch': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'delete': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'list': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'read': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'replace': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'restore': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'softDelete': every repository call carries the request’s CRUD context as ctx
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > repository calls > 'update': every repository call carries the request’s CRUD context as ctx

## CRUD-SEC-024

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-008
- statement: sha256:5d6d1fa72803
- covers:
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'create': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'createBatch': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'delete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'list': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'read': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'replace': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'restore': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'softDelete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Generated') > 'update': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'create': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'createBatch': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'delete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'list': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'read': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'replace': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'restore': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'softDelete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Pre-decorated') > 'update': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'create': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'createBatch': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'delete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'list': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'read': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'replace': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'restore': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'softDelete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CCB Subclass') > 'update': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'create': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'createBatch': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'delete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'list': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'read': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'replace': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'restore': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'softDelete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('CQRS Resolver') > 'update': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'create': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'createBatch': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'delete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'list': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'read': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'replace': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'restore': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'softDelete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('Operation Resolver') > 'update': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'create': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'createBatch': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'delete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'list': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'read': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'replace': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'restore': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'softDelete': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-request-policy.e2e-spec.ts › CRUD request policy ('forFeature') > 'update': the CRUD context’s action is the operation’s category
  - packages/nestjs-crud/src/__tests__/crud-spec.factory.spec.ts › CrudSpec factory > CrudSpec.action() > should not take an authority action no category is

## CRUD-SEC-025

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-008
- dependsOn: REPOSITORY-SEC-069, REPOSITORY-SEC-075
- statement: sha256:2a83108acdcd
- covers:
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > 100% configuration (generated controller) > should build the adapter over the repository registered under the entity key
  - packages/nestjs-crud/src/__tests__/crud.module.forfeature.spec.ts › CrudModule.forFeature > an entity key the root does not register > should fail startup

## CRUD-SEC-026

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-006
- dependsOn: REPOSITORY-SEC-001, REPOSITORY-SEC-024
- statement: sha256:69da9ac9651a
- covers:
  - packages/nestjs-crud/src/__tests__/request-body-hierarchy.e2e-spec.ts › CRUD request body — controller-level-only schema (#467) > validates the create body against the controller-level schema, not just documents it
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/crud-empty-body-guard.util.spec.ts › withEmptyBodyGuard > rejects an empty object when allowEmptyBody is false

## CRUD-SEC-027

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-013
- dependsOn: REPOSITORY-SEC-002
- statement: sha256:e468375b9a33
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > read > 'delete': should not narrow the row it reads first
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > read > 'replace': should not narrow the row it reads first
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > read > 'restore': should not narrow the row it reads first
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > read > 'softDelete': should not narrow the row it reads first
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > read > 'update': should not narrow the row it reads first

## CRUD-SEC-028

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-014
- statement: sha256:64e13e07e7b9
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > buildWhere > options.query.filter > should keep each branch of a search-form default filter whole, ANDed with the caller’s search
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should AND the keys of each $and branch
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should AND the keys of each $or branch, and OR the branches
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should keep a nested branch’s keys together
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should refuse '$and that is not an array' with 400
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should refuse '$or beside $and' with 400
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should refuse '$or that is not an array' with 400
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > branches keep every key they hold > should refuse 'a field beside $and' with 400
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-scondition.converter.spec.ts › SConditionConverter > fields combined with $or > should combine field conditions with $or using and

## CRUD-SEC-029

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-019
- statement: sha256:95051ac9e83f
- covers:
  - packages/nestjs-crud/src/__tests__/crud-hybrid-own-parameters.e2e-spec.ts › a hybrid entry for a method with its own body schema > runs a body the method’s schema accepts
  - packages/nestjs-crud/src/__tests__/crud-hybrid-own-parameters.e2e-spec.ts › a hybrid entry for a method with its own body schema > still validates the body against the method’s schema
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'api.body'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'api.operation'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'api.params'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'api.query'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'api.response'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'request.body'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'request.bodyBatch'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'response.serialization'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its 'transactional'
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its command class
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its command handler
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its extraDecorators
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its path
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its query class
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its requireVersion
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > applies its validation
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > binds only the body a method leaves unbound, keeping what it binds first
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > keeps the method’s own parameters
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > keeps the method’s own setting for an option it doesn’t give
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > leaves an inherited method’s parameters as its class declares them
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > refuses a handler for a method the class inherits
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > refuses options for a method the class inherits
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > a hybrid entry for a method the class already has > refuses to bind the parameters of an inherited method
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > applies the controller’s extraDecorators to a hybrid class
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > applies the controller’s extraDecorators to a pre-decorated class
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/configurable-crud.builder.spec.ts › ConfigurableCrudBuilder > the options each path applies > applies the extraDecorators setExtras adds to a generated class

## CRUD-SEC-030

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-016
- statement: sha256:3fcf7d541d3f
- covers:
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the answer of a soft delete or restore > 'restore': is a read narrowed by the route, never the row read first
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the answer of a soft delete or restore > 'softDelete': is a read narrowed by the route, never the row read first
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the answer of a soft delete or restore > restore: reads nothing more when the route returns nothing
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the answer of a soft delete or restore > softDelete: reads nothing more when the route returns nothing

## CRUD-SEC-031

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-020
- statement: sha256:3f8b3b74315a
- covers:
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > caps a list asked for a limit of 0
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > takes the maxLimit forRoot gives
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > takes the route’s own maxLimit over the default
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > with 'no settings', a list is capped at 100
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > with 'settings without maxLimit', a list is capped at 100
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with forRoot and register() together > with forRoot setting '3', 'forRoot first', every list takes forRoot’s cap
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with forRoot and register() together > with forRoot setting '3', 'register first', every list takes forRoot’s cap
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with forRoot and register() together > with forRoot setting 'nothing', 'forRoot first', every list takes forRoot’s cap
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with forRoot and register() together > with forRoot setting 'nothing', 'register first', every list takes forRoot’s cap
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit with register() and no forRoot > caps a list at 100
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > accepts @CrudMaxLimit(1)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > accepts @CrudMaxLimit(false)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses -1 in forRoot’s settings at startup
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses 0 in forRoot’s settings at startup
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses 1.5 in forRoot’s settings at startup
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses @CrudMaxLimit(-1)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses @CrudMaxLimit(0)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses @CrudMaxLimit(1.5)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses @CrudMaxLimit(Infinity)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses @CrudMaxLimit(NaN)
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses Infinity in forRoot’s settings at startup
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses NaN in forRoot’s settings at startup
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > refuses one a forRootAsync factory gives at startup
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > starts with settings 1
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > starts with settings false
  - packages/nestjs-crud/src/__tests__/crud-max-limit-refusal.spec.ts › a maxLimit that is not a positive whole number or false > starts with settings undefined

## CRUD-SEC-032

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-021
- statement: sha256:40241dcc719b
- covers:
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > refuses limit=-1 with 400, so the cap holds
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > refuses limit=0.5 with 400, so the cap holds
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > refuses offset=-1 with 400, so the cap holds
  - packages/nestjs-crud/src/__tests__/crud-default-max-limit.e2e-spec.ts › the maxLimit a list takes when its route gives none > refuses page=-1 with 400, so the cap holds
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > accepts a limit of 0
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > accepts a offset of 0
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > accepts a page of 0
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > refuses a 'limit' of '-1'
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > refuses a 'limit' of '0.5'
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > refuses a 'offset' of '-1'
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > refuses a 'offset' of '0.5'
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > refuses a 'page' of '-1'
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse paging values > refuses a 'page' of '0.5'

## CRUD-SEC-033

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-023
- statement: sha256:06137139f4a0
- covers:
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > with a between condition given 'one value' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/__tests__/crud-search-refusals.e2e-spec.ts › a malformed s search (e2e) > with a between condition given 'three values' is refused with 400 CRUD_QUERY_PARSER_ERROR
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > refuses foo||$between||1, which does not give two values
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse filter > refuses foo||$between||1,2,3, which does not give two values
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse or > refuses foo||$between||1, which does not give two values
  - packages/nestjs-crud/src/infrastructure/request/__tests__/crud-query.parser.spec.ts › #request-query > CrudQueryParser > #parseQuery > #parse or > refuses foo||$between||1,2,3, which does not give two values

## CRUD-SEC-034

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-021
- dependsOn: REPOSITORY-SEC-022
- statement: sha256:2a1dd191784e
- covers:
  - packages/nestjs-crud/src/__tests__/crud-route-columns-startup.e2e-spec.ts › a route whose allow and exclude leave no column > refuses a list route at startup when its allow names no column
  - packages/nestjs-crud/src/__tests__/crud-route-columns-startup.e2e-spec.ts › a route whose allow and exclude leave no column > refuses a read route at startup when its allow names no column
  - packages/nestjs-crud/src/__tests__/crud-route-columns-startup.e2e-spec.ts › a route whose allow and exclude leave no column > refuses a route at startup when its exclude removes every allowed column
  - packages/nestjs-crud/src/__tests__/crud-route-columns-startup.e2e-spec.ts › a route whose allow and exclude leave no column > starts a route that leaves a column
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the read columns of an entity with no primary column > refuses a select the route leaves with no column
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the read columns of an entity with no primary column > selects what the route lets through
  - packages/nestjs-crud/src/infrastructure/adapters/__tests__/crud.adapter.spec.ts › CrudAdapter > the read columns of an entity with no primary column > still limits a read to the route’s columns when the route allows none

## CRUD-SEC-035

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-021
- statement: sha256:e303700e582a
- covers:
  - packages/nestjs-crud/src/__tests__/crud-adapter-registration.spec.ts › CRUD adapters registered for one entity key > refuses at startup a second adapter CRUD did not build
  - packages/nestjs-crud/src/__tests__/crud-adapter-registration.spec.ts › CRUD adapters registered for one entity key > refuses at startup two adapters of different classes
  - packages/nestjs-crud/src/__tests__/crud-adapter-registration.spec.ts › CRUD adapters registered for one entity key > refuses at startup two adapters of one class over different repositories
  - packages/nestjs-crud/src/__tests__/crud-adapter-registration.spec.ts › CRUD adapters registered for one entity key > starts with two adapters CRUD built from one class over one repository
  - packages/nestjs-crud/src/infrastructure/utils/__tests__/resolve-crud-adapter.spec.ts › the CRUD adapter of an entity key > is told apart from one whose key differs only in case

## CRUD-SEC-036

- kind: SEC · status: accepted · decidedIn: CRUD-DEC-021
- statement: sha256:68336356c3f8
- covers:
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated operation’s own request and response options > pins an update’s row by the operation’s own params
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a generated operation’s own request and response options > pins the row by the operation’s own params
  - packages/nestjs-crud/src/__tests__/crud-route-level-options.e2e-spec.ts › a hybrid entry’s params, resource and returnDeleted > pins the row by the entry’s params
  - packages/nestjs-crud/src/infrastructure/services/__tests__/crud-metaview.service.spec.ts › CrudMetaview > getContextOptions (params) > lets a method’s params replace the class’s
