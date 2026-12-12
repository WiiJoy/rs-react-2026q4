import { useEffect } from 'react';

export function readLocalStorage(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function useLocalStorage(key: string, value: unknown): void {
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Best-effort persistence: a storage failure must not crash the app.
    }
  }, [key, value]);
}
