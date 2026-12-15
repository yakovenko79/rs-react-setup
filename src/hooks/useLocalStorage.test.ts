import { renderHook } from '@testing-library/react';
import { readFromLocalStorage, useLocalStorage } from './useLocalStorage';

const parseStrings = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [];

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('readFromLocalStorage', () => {
  it('returns fallback when key does not exist', () => {
    expect(readFromLocalStorage('missing-key', ['default'], parseStrings)).toEqual(['default']);
  });

  it('parses valid JSON using the provided parser', () => {
    window.localStorage.setItem('cities', JSON.stringify(['London', 123, 'Paris']));

    expect(readFromLocalStorage('cities', [], parseStrings)).toEqual(['London', 'Paris']);
  });

  it('returns fallback on malformed JSON or when getItem throws', () => {
    window.localStorage.setItem('broken', '{not-valid-json');
    expect(readFromLocalStorage('broken', ['fallback'], parseStrings)).toEqual(['fallback']);

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(readFromLocalStorage('cities', ['fallback'], parseStrings)).toEqual(['fallback']);
  });
});

describe('useLocalStorage', () => {
  it('writes initial value and updates storage on rerender', () => {
    const { rerender } = renderHook(
      ({ value }: { value: string[] }) => useLocalStorage('cities', value),
      { initialProps: { value: ['London'] } },
    );

    expect(window.localStorage.getItem('cities')).toBe(JSON.stringify(['London']));

    rerender({ value: ['London', 'Tokyo'] });
    expect(window.localStorage.getItem('cities')).toBe(JSON.stringify(['London', 'Tokyo']));
  });

  it('does not throw when setItem fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => {
      renderHook(() => useLocalStorage('cities', ['London']));
    }).not.toThrow();
  });
});
