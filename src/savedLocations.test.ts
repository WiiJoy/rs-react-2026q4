import { describe, expect, it } from 'vitest';

import type { SavedLocation, Weather } from './types';
import { isSaved, savedLocationsReducer, sameLocation } from './savedLocations';

const weather: Weather = { tempC: 12.5, code: 0, fetchedAt: 1_700_000_000_000 };

const london: SavedLocation = {
  id: 'id-london',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  weather,
  status: 'success',
};

const paris: SavedLocation = {
  id: 'id-paris',
  name: 'Paris',
  latitude: 48.8566,
  longitude: 2.3522,
  units: 'metric',
  weather,
  status: 'success',
};

const deepFreeze = (state: SavedLocation[]): SavedLocation[] =>
  Object.freeze(state.map((item) => Object.freeze(item))) as SavedLocation[];

describe('savedLocationsReducer', () => {
  describe('add', () => {
    it('appends a new location to the list', () => {
      const state = deepFreeze([london]);
      expect(savedLocationsReducer(state, { type: 'add', location: paris })).toEqual([
        london,
        paris,
      ]);
    });

    it('returns the same state reference for a duplicate natural key', () => {
      const state = deepFreeze([london]);
      const duplicate: SavedLocation = { ...london, id: 'id-other' };
      expect(savedLocationsReducer(state, { type: 'add', location: duplicate })).toBe(state);
    });

    it('treats the same place with different units as a different location', () => {
      const state = deepFreeze([london]);
      const imperial: SavedLocation = { ...london, id: 'id-imperial', units: 'imperial' };
      expect(savedLocationsReducer(state, { type: 'add', location: imperial })).toEqual([
        london,
        imperial,
      ]);
    });
  });

  describe('remove', () => {
    it('removes the item with the given id', () => {
      const state = deepFreeze([london, paris]);
      expect(savedLocationsReducer(state, { type: 'remove', id: paris.id })).toEqual([london]);
    });

    it('returns the same state reference for an unknown id', () => {
      const state = deepFreeze([london]);
      expect(savedLocationsReducer(state, { type: 'remove', id: 'id-unknown' })).toBe(state);
    });
  });

  describe('refetchStart', () => {
    it('sets the item status to loading and clears its error', () => {
      const state = deepFreeze([{ ...london, status: 'error', error: 'Network error' }]);
      const next = savedLocationsReducer(state, { type: 'refetchStart', id: london.id });
      expect(next[0]).toEqual({ ...london, status: 'loading' });
    });

    it('keeps the cached weather while refetching', () => {
      const state = deepFreeze([london]);
      const next = savedLocationsReducer(state, { type: 'refetchStart', id: london.id });
      expect(next[0].weather).toBe(weather);
    });

    it('leaves other items untouched', () => {
      const state = deepFreeze([london, paris]);
      const next = savedLocationsReducer(state, { type: 'refetchStart', id: london.id });
      expect(next[1]).toBe(paris);
    });

    it('returns the same state reference for an unknown id', () => {
      const state = deepFreeze([london]);
      expect(savedLocationsReducer(state, { type: 'refetchStart', id: 'id-unknown' })).toBe(state);
    });
  });

  describe('refetchSuccess', () => {
    it('caches the fresh weather and sets the status to success', () => {
      const fresh: Weather = { tempC: 20.1, code: 61, fetchedAt: 1_700_000_060_000 };
      const state = deepFreeze([{ ...london, status: 'loading' }]);
      const next = savedLocationsReducer(state, {
        type: 'refetchSuccess',
        id: london.id,
        weather: fresh,
      });
      expect(next[0]).toEqual({ ...london, weather: fresh, status: 'success' });
    });

    it('clears a previous error on success', () => {
      const fresh: Weather = { tempC: 20.1, code: 61, fetchedAt: 1_700_000_060_000 };
      const state = deepFreeze([{ ...london, status: 'error', error: 'Network error' }]);
      const next = savedLocationsReducer(state, {
        type: 'refetchSuccess',
        id: london.id,
        weather: fresh,
      });
      expect(next[0].error).toBeUndefined();
    });

    it('returns the same state reference for an unknown id', () => {
      const state = deepFreeze([london]);
      expect(
        savedLocationsReducer(state, { type: 'refetchSuccess', id: 'id-unknown', weather }),
      ).toBe(state);
    });
  });

  describe('refetchError', () => {
    it('stores the error and sets the status to error', () => {
      const state = deepFreeze([{ ...london, status: 'loading' }]);
      const next = savedLocationsReducer(state, {
        type: 'refetchError',
        id: london.id,
        error: 'Timeout',
      });
      expect(next[0]).toEqual({ ...london, status: 'error', error: 'Timeout' });
    });

    it('keeps the cached weather after a failed refetch', () => {
      const state = deepFreeze([london]);
      const next = savedLocationsReducer(state, {
        type: 'refetchError',
        id: london.id,
        error: 'Timeout',
      });
      expect(next[0].weather).toBe(weather);
    });

    it('returns the same state reference for an unknown id', () => {
      const state = deepFreeze([london]);
      expect(
        savedLocationsReducer(state, { type: 'refetchError', id: 'id-unknown', error: 'Timeout' }),
      ).toBe(state);
    });
  });
});

describe('natural key helpers', () => {
  it('matches by coordinates and units', () => {
    expect(isSaved([london], { latitude: 51.5072, longitude: -0.1276, units: 'metric' })).toBe(
      true,
    );
  });

  it('does not match the same place with different units', () => {
    expect(isSaved([london], { latitude: 51.5072, longitude: -0.1276, units: 'imperial' })).toBe(
      false,
    );
  });

  it('does not match different coordinates', () => {
    expect(isSaved([london], { latitude: 51.5073, longitude: -0.1276, units: 'metric' })).toBe(
      false,
    );
  });

  it('sameLocation ignores the name — only the natural key matters', () => {
    expect(sameLocation(london, paris)).toBe(false);
    expect(
      sameLocation(london, { ...paris, latitude: london.latitude, longitude: london.longitude }),
    ).toBe(true);
  });
});
