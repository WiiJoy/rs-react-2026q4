import { useCallback, useReducer } from 'react';

import { initSavedLocations, savedLocationsReducer, SAVED_LOCATIONS_KEY } from './savedLocations';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';
import type { SavedLocation, Weather } from './types';

export function useSavedLocations() {
  const [saved, dispatch] = useReducer(savedLocationsReducer, undefined, () =>
    initSavedLocations(readLocalStorage(SAVED_LOCATIONS_KEY)),
  );
  useLocalStorage(SAVED_LOCATIONS_KEY, saved);

  const addLocation = useCallback(
    (location: SavedLocation) => dispatch({ type: 'add', location }),
    [],
  );
  const handleRemove = useCallback((id: string) => dispatch({ type: 'remove', id }), []);
  const handleRefetch = useCallback((id: string) => dispatch({ type: 'refetchStart', id }), []);
  const handleRefetchDone = useCallback(
    (id: string, weather: Weather) => dispatch({ type: 'refetchSuccess', id, weather }),
    [],
  );
  const handleRefetchFailed = useCallback(
    (id: string, error: string) => dispatch({ type: 'refetchError', id, error }),
    [],
  );

  return {
    saved,
    addLocation,
    handleRemove,
    handleRefetch,
    handleRefetchDone,
    handleRefetchFailed,
  };
}
