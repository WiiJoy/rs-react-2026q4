import { useReducer, useState } from 'react';

import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import {
  initSavedLocations,
  isSaved,
  savedLocationsReducer,
  SAVED_LOCATIONS_KEY,
} from './savedLocations';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';
import type { SavedLocation, SearchState } from './types';

export function App() {
  const [saved, dispatch] = useReducer(savedLocationsReducer, undefined, () =>
    initSavedLocations(readLocalStorage(SAVED_LOCATIONS_KEY)),
  );
  useLocalStorage(SAVED_LOCATIONS_KEY, saved);

  const [current] = useState<SearchState>({ status: 'idle' });

  const handleSave = () => {
    if (current.status !== 'success') return;
    const { name, latitude, longitude, units, weather } = current;
    const location: SavedLocation = {
      id: crypto.randomUUID(),
      name,
      latitude,
      longitude,
      units,
      weather,
      status: 'success',
    };
    dispatch({ type: 'add', location });
  };

  const handleRemove = (id: string) => {
    dispatch({ type: 'remove', id });
  };

  const saveDisabled =
    current.status === 'success' &&
    isSaved(saved, {
      latitude: current.latitude,
      longitude: current.longitude,
      units: current.units,
    });

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar />
      <section aria-label="Current weather">
        <WeatherCard state={current} saveDisabled={saveDisabled} onSave={handleSave} />
      </section>
      <section aria-label="Saved locations">
        <SavedLocations items={saved} onRemove={handleRemove} />
      </section>
    </main>
  );
}
