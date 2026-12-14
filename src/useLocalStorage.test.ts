import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readLocalStorage, useLocalStorage } from './useLocalStorage';

describe('readLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns undefined for a missing key', () => {
    expect(readLocalStorage('missing')).toBeUndefined();
  });

  it('parses stored JSON', () => {
    window.localStorage.setItem('key', JSON.stringify({ a: 1 }));
    expect(readLocalStorage('key')).toEqual({ a: 1 });
  });

  it('returns undefined for corrupted JSON', () => {
    window.localStorage.setItem('key', '{not-json');
    expect(readLocalStorage('key')).toBeUndefined();
  });
});

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('writes the value under the key on mount', () => {
    renderHook(() => useLocalStorage('key', { a: 1 }));
    expect(window.localStorage.getItem('key')).toBe(JSON.stringify({ a: 1 }));
  });

  it('re-writes when the value changes', () => {
    const { rerender } = renderHook(({ value }) => useLocalStorage('key', value), {
      initialProps: { value: 1 },
    });
    rerender({ value: 2 });
    expect(JSON.parse(window.localStorage.getItem('key') ?? 'null')).toBe(2);
  });

  it('does not re-write when the value reference is unchanged', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const props = { value: { a: 1 } };
    const { rerender } = renderHook(({ value }) => useLocalStorage('key', value), {
      initialProps: props,
    });
    rerender(props);
    expect(setItem).toHaveBeenCalledTimes(1);
    setItem.mockRestore();
  });

  it('survives a failing write (quota exceeded / storage unavailable)', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => renderHook(() => useLocalStorage('key', { a: 1 }))).not.toThrow();
    setItem.mockRestore();
  });
});
