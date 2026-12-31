// @ts-check
import conceptaConfig from '@concepta/eslint-config/nest';
import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';
import tsdocPlugin from 'eslint-plugin-tsdoc';
import jsdocPlugin from 'eslint-plugin-jsdoc';
import nPlugin from 'eslint-plugin-n';

// The 15 packages: the same set as root tsconfig.json's `references` and
// tsconfig.eslint.json's `include`. Type-aware linting needs a package to be
// in all three, or the parser fails to find its files.
const packageNames = [
  'nestjs-core',
  'nestjs-repository',
  'nestjs-repository-typeorm',
  'nestjs-repository-drizzle',
  'nestjs-crud',
  'nestjs-cache',
  'nestjs-otp',
  'nestjs-role',
  'nestjs-password',
  'nestjs-user',
  'nestjs-invitation',
  'nestjs-federated',
  'nestjs-authentication',
  'nestjs-access-control',
  'nestjs-file',
];
// Packages with runnable examples beside `src` (`examples/`, never
// published). Each has its own `examples/tsconfig.json`, which maps the
// package name to its source.
const examplePackages = [
  'nestjs-repository',
  'nestjs-access-control',
  'nestjs-crud',
];
const exampleFiles = examplePackages.map(
  (name) => `packages/${name}/examples/**/*.ts`,
);
const sourceFiles = [
  ...packageNames.map((name) => `packages/${name}/src/**/*.ts`),
  ...exampleFiles,
];

// Guard the optional/* entry-point boundary (see the root README's Entry
// Points section): an optional peer dependency may only be imported from the
// source backing that dependency's optional/* entry point, or from tests and
// fixtures. `nestjs-repository-typeorm` and `nestjs-crud` are exempt — they
// are the TypeORM driver and the CRUD framework these entry points build on,
// so restricting them from importing their own reason for existing is
// pointless.
const optionalDepFreePackages = [
  'nestjs-repository-typeorm',
  'nestjs-repository-drizzle',
  'nestjs-crud',
];
const optionalDepRestrictedPackages = packageNames.filter(
  (name) => !optionalDepFreePackages.includes(name),
);
const optionalDepRestrictedFiles = optionalDepRestrictedPackages.map(
  (name) => `packages/${name}/src/**/*.ts`,
);
const optionalDepAllowedFiles = optionalDepRestrictedPackages.flatMap(
  (name) => [
    `packages/${name}/src/gateways/http/**/*.ts`,
    `packages/${name}/src/infrastructure/persistence/typeorm/**/*.ts`,
    `packages/${name}/src/infrastructure/seeding/**/*.ts`,
    `packages/${name}/src/infrastructure/schemas/*-paginated.schema.ts`,
    `packages/${name}/src/infrastructure/schemas/*-create-batch.schema.ts`,
    `packages/${name}/src/domain/value-objects/money/**/*.ts`,
    `packages/${name}/src/durable/**/*.ts`,
    `packages/${name}/src/**/__tests__/**/*.ts`,
    `packages/${name}/src/**/__fixtures__/**/*.ts`,
    `packages/${name}/src/**/*.spec.ts`,
    `packages/${name}/src/**/*.fixture.ts`,
  ],
);

// `regex` (not `group`) — `group` uses gitignore-style matching via the
// `ignore` package, which is unanchored: a pattern like `typeorm/**` matches
// ANY path with a `typeorm` path segment, including our own relative import
// `./infrastructure/persistence/typeorm/cache-sqlite.entity.js` from inside
// optional-typeorm.ts. `regex` is tested with `RegExp#test` against the raw
// import source, so anchoring with `^...$` matches only the bare specifier
// or a subpath of it (`typeorm`, `typeorm/browser`), never a relative path.
const optionalDepPattern = (name, message) => ({
  regex: `^${name}(/.*)?$`,
  message,
});
const OPTIONAL_DEP_RESTRICTED_PATTERNS = [
  optionalDepPattern(
    '@bitwild/nestjs-crud',
    "Only the optional/crud entry point may import this (src/gateways/http/**, *-paginated.schema.ts, *-create-batch.schema.ts) — see the root README's Entry Points section.",
  ),
  optionalDepPattern(
    '@bitwild/nestjs-repository-typeorm',
    "Only the optional/typeorm entry point may import this (src/infrastructure/persistence/typeorm/**) — see the root README's Entry Points section.",
  ),
  optionalDepPattern(
    'typeorm',
    "Only the optional/typeorm entry point may import this (src/infrastructure/persistence/typeorm/**) — see the root README's Entry Points section.",
  ),
  optionalDepPattern(
    '@concepta/typeorm-seeding',
    "Only the optional/seeding entry point may import this (src/infrastructure/seeding/**) — see the root README's Entry Points section.",
  ),
  optionalDepPattern(
    '@faker-js/faker',
    "Only the optional/seeding entry point may import this (src/infrastructure/seeding/**) — see the root README's Entry Points section.",
  ),
  optionalDepPattern(
    'decimal.js',
    "Only the optional/money entry point may import this (src/domain/value-objects/money/**) — see the root README's Entry Points section.",
  ),
  optionalDepPattern(
    '@nestjs/outbox',
    "Only the optional/outbox entry point may import this (src/durable/**) — see the root README's Entry Points section.",
  ),
];

const CASL_RESTRICTED_PATTERN = optionalDepPattern(
  '@casl/ability',
  "Only the repository's optional/casl entry point may import this (src/casl/**) — see the root README's Entry Points section.",
);
const CASL_RESTRICTED_FILES = ['packages/nestjs-repository/src/**/*.ts'];
const CASL_ALLOWED_FILES = [
  'packages/nestjs-repository/src/casl/**/*.ts',
  'packages/nestjs-repository/src/**/__tests__/**/*.ts',
  'packages/nestjs-repository/src/**/__fixtures__/**/*.ts',
  'packages/nestjs-repository/src/**/*.spec.ts',
  'packages/nestjs-repository/src/**/*.fixture.ts',
];

// `@nestjs/cqrs` is optional for CRUD: only its optional/cqrs resolver may
// import it.
const CQRS_RESTRICTED_PATTERN = optionalDepPattern(
  '@nestjs/cqrs',
  "Only CRUD's optional/cqrs entry point may import this (src/infrastructure/resolvers/crud-cqrs.resolver.ts) — see the root README's Entry Points section.",
);
const CQRS_RESTRICTED_FILES = ['packages/nestjs-crud/src/**/*.ts'];
const CQRS_ALLOWED_FILES = [
  'packages/nestjs-crud/src/infrastructure/resolvers/crud-cqrs.resolver.ts',
  'packages/nestjs-crud/src/**/__tests__/**/*.ts',
  'packages/nestjs-crud/src/**/__fixtures__/**/*.ts',
  'packages/nestjs-crud/src/**/*.spec.ts',
  'packages/nestjs-crud/src/**/*.fixture.ts',
];

// The optional-dep-free packages are exempt only from the deps they exist
// for: `@nestjs/outbox` is optional for them too, so their main entry must
// not reach it either.
const OUTBOX_RESTRICTED_PATTERNS = OPTIONAL_DEP_RESTRICTED_PATTERNS.filter(
  ({ regex }) => regex.startsWith('^@nestjs/outbox'),
);
const outboxRestrictedFiles = optionalDepFreePackages.map(
  (name) => `packages/${name}/src/**/*.ts`,
);
const outboxAllowedFiles = optionalDepFreePackages.flatMap((name) => [
  `packages/${name}/src/durable/**/*.ts`,
  `packages/${name}/src/**/__tests__/**/*.ts`,
  `packages/${name}/src/**/__fixtures__/**/*.ts`,
  `packages/${name}/src/**/*.spec.ts`,
  `packages/${name}/src/**/*.fixture.ts`,
]);

export default tseslint.config(
  // Ignore patterns
  {
    ignores: [
      'packages/*/dist/**',
      '**/node_modules/**',
      '**/.eslintrc.js',
      '**/.eslintrc.spec.js',
      '**/tsconfig.json',
      '**/tsconfig.eslint.json',
      '**/commitlint.config.js',
    ],
  },

  // Type-aware rules, scoped to the packages
  {
    files: sourceFiles,
    extends: [
      ...conceptaConfig.filter((config) => config !== undefined),
      jsdocPlugin.configs['flat/recommended-typescript'],
    ],
    languageOptions: {
      parserOptions: {
        project: [
          './tsconfig.eslint.json',
          ...examplePackages.map(
            (name) => `./packages/${name}/examples/tsconfig.json`,
          ),
        ],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      import: importPlugin,
      tsdoc: tsdocPlugin,
      n: nPlugin,
    },
    settings: {
      jsdoc: {
        mode: 'typescript',
      },
    },
    rules: {
      // Import rules
      'import/no-duplicates': 'error',
      'import/no-extraneous-dependencies': 'error',
      // nodenext requires explicit `.js` on relative imports — `tsc` enforces
      // this as TS2835; this keeps it enforced at lint time too, and keeps it
      // enforced if `moduleResolution` is ever relaxed. Unlike
      // eslint-plugin-import's `import/extensions`, this rule correctly
      // handles dotted-suffix filenames (`*.exception.ts`, `*.interface.ts`,
      // etc. — most of this repo) without needing a TS-aware resolver.
      'n/file-extension-in-import': ['error', 'always'],
      // Project-specific import order with @nestjs and our own path groups
      'import/order': [
        'error',
        {
          pathGroups: [
            {
              pattern: '@nestjs/**',
              group: 'external',
              position: 'after',
            },
            {
              pattern: '@{bitwild,concepta}/**',
              group: 'external',
              position: 'after',
            },
            {
              pattern: '{./__fixtures__/**,../__fixtures__/**}',
              group: 'sibling',
              position: 'after',
            },
          ],
          alphabetize: {
            order: 'asc',
            caseInsensitive: false,
          },
          pathGroupsExcludedImportTypes: ['builtin', 'object'],
          'newlines-between': 'always',
        },
      ],

      // NestJS typed rules
      '@darraghor/nestjs-typed/param-decorator-name-matches-route-param': 'off',
      '@darraghor/nestjs-typed/injectable-should-be-provided': 'off',

      // JSDoc/TSDoc rules
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
      // Disable nested param checking since TSDoc doesn't support dot notation
      'jsdoc/check-param-names': ['warn', { checkDestructured: false }],
      'tsdoc/syntax': 'error',

      // ESM tree-shaking: enforce `import type` for type-only imports
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],

      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-returns': 'off',
    },
  },

  // optional/* entry-point boundary — restrict, then re-allow where expected
  {
    files: optionalDepRestrictedFiles,
    rules: {
      'no-restricted-imports': ['error', { patterns: OPTIONAL_DEP_RESTRICTED_PATTERNS }],
    },
  },
  {
    files: optionalDepAllowedFiles,
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  // `@casl/ability` is optional for the repository only (its optional/casl
  // entry point); other packages may depend on it outright.
  {
    files: CASL_RESTRICTED_FILES,
    // Also every file the boundary above already allows its own peer in.
    ignores: [...CASL_ALLOWED_FILES, ...optionalDepAllowedFiles],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...OPTIONAL_DEP_RESTRICTED_PATTERNS, CASL_RESTRICTED_PATTERN] },
      ],
    },
  },
  {
    files: outboxRestrictedFiles,
    rules: {
      'no-restricted-imports': ['error', { patterns: OUTBOX_RESTRICTED_PATTERNS }],
    },
  },
  {
    files: outboxAllowedFiles,
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    files: CQRS_RESTRICTED_FILES,
    // Also every file the outbox boundary above already allows.
    ignores: [...CQRS_ALLOWED_FILES, ...outboxAllowedFiles],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...OUTBOX_RESTRICTED_PATTERNS, CQRS_RESTRICTED_PATTERN] },
      ],
    },
  },

  // Examples show the package, not OpenAPI: their controllers carry no
  // Swagger decorators. They are applications, so what they run on (a
  // driver, its database) comes from the workspace root, never from the
  // package they show.
  {
    files: exampleFiles,
    rules: {
      '@darraghor/nestjs-typed/controllers-should-supply-api-tags': 'off',
      '@darraghor/nestjs-typed/api-method-should-specify-api-response': 'off',
      'import/no-extraneous-dependencies': [
        'error',
        {
          packageDir: [
            import.meta.dirname,
            ...examplePackages.map(
              (name) => `${import.meta.dirname}/packages/${name}`,
            ),
          ],
        },
      ],
    },
  },

  // Spec and fixture files override
  {
    files: [
      ...packageNames.flatMap((name) => [
        `packages/${name}/src/**/*.spec.ts`,
        `packages/${name}/src/**/*.fixture.ts`,
      ]),
      ...exampleFiles.map((glob) => glob.replace(/\*\.ts$/, '*.e2e-spec.ts')),
    ],
    rules: {
      '@darraghor/nestjs-typed/controllers-should-supply-api-tags': 'off',
      '@darraghor/nestjs-typed/api-method-should-specify-api-response': 'off',
      'jsdoc/tag-lines': 'off',
      'tsdoc/syntax': 'off',
    },
  },

  // `causal-context` is framework-agnostic by design — forbid framework
  // imports here so the boundary can't silently erode.
  {
    files: ['packages/nestjs-core/src/domain/events/causal-context/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@nestjs/*',
                '@nestjs/**',
                '@bitwild/*',
                '@bitwild/**',
                '@concepta/*',
                '@concepta/**',
              ],
              message:
                'causal-context is framework-agnostic — framework imports belong in the adapter layer (domain/events/*.ts, infrastructure/context/*.ts), not here.',
            },
          ],
        },
      ],
    },
  },
);
