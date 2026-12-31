import { covers } from '@tsyche/assurance-ledger/covers';

import { type ConformanceTestApiInterface } from '../interfaces/conformance-test-api.interface.js';
import { tagConformanceSections } from '../tag-conformance-sections.js';

type CaseFn = Parameters<ConformanceTestApiInterface['it']>[1];

/**
 * A test runner that records each case. It collects a describe's body after
 * the call that declares it, as vitest does: `collect()` runs them.
 */
function recordingRunner() {
  const cases: { name: string; fn: CaseFn }[] = [];
  const pending: (() => void)[] = [];
  const collect = () => {
    for (let body = pending.shift(); body; body = pending.shift()) {
      body();
    }
  };
  const api: ConformanceTestApiInterface = {
    describe: (_name, fn) => {
      pending.push(fn);
    },
    it: (name, fn) => {
      cases.push({ name, fn });
    },
    beforeAll: () => undefined,
    afterAll: () => undefined,
    beforeEach: () => undefined,
  };
  return { api, cases, collect };
}

describe(tagConformanceSections.name, () => {
  it(
    'passes each case through the tag with its section, nested describes included',
    covers('REPOSITORY-FEAT-038', async () => {
      const { api, cases, collect } = recordingRunner();
      const seen: string[] = [];
      const tagged = tagConformanceSections(api, (section, fn) => {
        seen.push(section);
        return async () => {
          seen.push(`ran in ${section}`);
          await fn();
        };
      });
      const body = vi.fn();

      tagged.describe('repository conformance: fake', () => {
        tagged.describe('metadata', () => {
          tagged.it('reports columns', body);
        });
        tagged.describe('counts', () => {
          tagged.describe('joins', () => {
            tagged.it('counts the root rows', body);
          });
        });
      });
      collect();

      expect(seen).toEqual(['metadata', 'counts']);
      expect(cases.map((c) => c.name)).toEqual([
        'reports columns',
        'counts the root rows',
      ]);

      for (const c of cases) {
        await c.fn();
      }
      expect(seen).toEqual([
        'metadata',
        'counts',
        'ran in metadata',
        'ran in counts',
      ]);
      expect(body).toHaveBeenCalledTimes(2);
    }),
  );

  it(
    'registers a case outside any section as it is',
    covers('REPOSITORY-FEAT-038', () => {
      const { api, cases, collect } = recordingRunner();
      const tag = vi.fn();
      const tagged = tagConformanceSections(api, tag);
      const body = vi.fn();

      tagged.describe('repository conformance: fake', () => {
        tagged.it('runs before any section', body);
      });
      tagged.it('runs outside the suite', body);
      collect();

      expect(tag).not.toHaveBeenCalled();
      expect(cases.map((c) => c.fn)).toEqual([body, body]);
    }),
  );

  it(
    'gives each case the section it is declared in, however late the runner collects it',
    covers('REPOSITORY-FEAT-038', () => {
      const { api, collect } = recordingRunner();
      const seen: string[] = [];
      const tagged = tagConformanceSections(api, (section, fn) => {
        seen.push(section);
        return fn;
      });

      tagged.describe('repository conformance: fake', () => {
        tagged.describe('metadata', () => {
          tagged.it('a', vi.fn());
        });
        tagged.it('b', vi.fn());
        tagged.describe('writes', () => {
          tagged.describe('updates', () => {
            tagged.it('c', vi.fn());
          });
        });
      });
      collect();

      expect(seen).toEqual(['metadata', 'writes']);
    }),
  );
});
