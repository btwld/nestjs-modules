import { isPage, markPage } from '../page-mark.util.js';

describe('markPage and isPage', () => {
  const page = () => ({
    data: [{ id: 1 }],
    count: 1,
    total: 1,
    page: 1,
    pageCount: 1,
    limit: 10,
  });

  it('marks the object it is given, and returns it', () => {
    const value = page();

    expect(markPage(value)).toBe(value);
    expect(isPage(value)).toEqual(true);
  });

  it('marks a frozen object', () => {
    const value = Object.freeze(page());

    expect(isPage(markPage(value))).toEqual(true);
  });

  it('does not mark a page-shaped value that was never marked', () => {
    expect(isPage(page())).toEqual(false);
  });

  it('does not mark a copy of a marked page', () => {
    const value = markPage(page());

    expect(isPage({ ...value })).toEqual(false);
    expect(isPage(structuredClone(value))).toEqual(false);
  });

  it.for([undefined, null, 0, '', 'page', true, []])(
    'is false for %o',
    (value) => {
      expect(isPage(value)).toEqual(false);
    },
  );
});
