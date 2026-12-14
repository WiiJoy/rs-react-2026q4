import { useCallback, useReducer, useState } from 'react';

import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import {
  initSavedLocations,
  isSaved,
  savedLocationsReducer,
  SAVED_LOCATIONS_KEY,
} from './savedLocations';
import { useCityWeather } from './useCityWeather';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';
import type { SavedLocation, SearchState, Units, Weather } from './types';

function toSavedLocation(current: SearchState): SavedLocation | undefined {
  if (current.status !== 'success') return;
  return {
    id: crypto.randomUUID(),
    name: current.name,
    latitude: current.latitude,
    longitude: current.longitude,
    units: current.units,
    weather: current.weather,
    status: 'success',
  };
}

function isCurrentSaved(saved: SavedLocation[], current: SearchState): boolean {
  if (current.status !== 'success') return false;
  return isSaved(saved, {
    latitude: current.latitude,
    longitude: current.longitude,
    units: current.units,
  });
}

export function App() {
  const [saved, dispatch] = useReducer(savedLocationsReducer, undefined, () =>
    initSavedLocations(readLocalStorage(SAVED_LOCATIONS_KEY)),
  );
  useLocalStorage(SAVED_LOCATIONS_KEY, saved);

  const [current, setCurrent] = useState<SearchState>({ status: 'idle' });
  const handleSearch = (query: string, units: Units) =>
    setCurrent({ status: 'loading', city: query, units });
  useCityWeather(current, setCurrent);

  const handleSave = () => {
    const location = toSavedLocation(current);
    if (location !== undefined) dispatch({ type: 'add', location });
  };
  const handleRemove = (id: string) => dispatch({ type: 'remove', id });

  const handleRefetch = useCallback((id: string) => dispatch({ type: 'refetchStart', id }), []);
  const handleRefetchDone = useCallback(
    (id: string, weather: Weather) => dispatch({ type: 'refetchSuccess', id, weather }),
    [],
  );
  const handleRefetchFailed = useCallback(
    (id: string, error: string) => dispatch({ type: 'refetchError', id, error }),
    [],
  );

  const saveDisabled = isCurrentSaved(saved, current);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSubmit={handleSearch} />
      <section aria-label="Current weather">
        <WeatherCard state={current} saveDisabled={saveDisabled} onSave={handleSave} />
      </section>
      <section aria-label="Saved locations">
        <SavedLocations
          items={saved}
          onRemove={handleRemove}
          onRefetch={handleRefetch}
          onResult={handleRefetchDone}
          onError={handleRefetchFailed}
        />
      </section>
    </main>
  );
}
