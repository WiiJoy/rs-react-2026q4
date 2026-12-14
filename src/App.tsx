import { useState } from 'react';

import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';
import { isSaved } from './savedLocations';
import { useCityWeather } from './useCityWeather';
import { useSavedLocations } from './useSavedLocations';
import type { SavedLocation, SearchState, Units } from './types';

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
  const {
    saved,
    addLocation,
    handleRemove,
    handleRefetch,
    handleRefetchDone,
    handleRefetchFailed,
  } = useSavedLocations();

  const [current, setCurrent] = useState<SearchState>({ status: 'idle' });
  const handleSearch = (query: string, units: Units) =>
    setCurrent({ status: 'loading', city: query, units });
  useCityWeather(current, setCurrent);

  const handleSave = () => {
    const location = toSavedLocation(current);
    if (location !== undefined) addLocation(location);
  };
  const saveDisabled = isCurrentSaved(saved, current);

  return (
    <ErrorBoundary onReset={() => setCurrent({ status: 'idle' })}>
      <main className="app">
        <h1 className="app__title">Weather Dashboard</h1>
        <SearchBar onSubmit={handleSearch} />
        <section aria-label="Current weather" className="panel">
          <WeatherCard state={current} saveDisabled={saveDisabled} onSave={handleSave} />
        </section>
        <section aria-label="Saved locations" className="panel">
          <SavedLocations
            items={saved}
            onRemove={handleRemove}
            onRefetch={handleRefetch}
            onResult={handleRefetchDone}
            onError={handleRefetchFailed}
          />
        </section>
        <footer className="app-footer">
          <ErrorTrigger />
        </footer>
      </main>
    </ErrorBoundary>
  );
}
