import { useEffect } from 'react';

export const readFromLocalStorage = <T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T,
): T => {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }

    const parsed: unknown = JSON.parse(raw);
    return parse(parsed);
  } catch {
    return fallback;
  }
};

export const useLocalStorage = <T>(key: string, value: T): void => {
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
};
