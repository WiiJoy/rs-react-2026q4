import { formatTemp } from '../temperature';

import type { SearchState } from '../types';

interface WeatherCardProps {
  state: SearchState;
  saveDisabled: boolean;
  onSave: () => void;
}

export function WeatherCard({ state, saveDisabled, onSave }: WeatherCardProps) {
  switch (state.status) {
    case 'idle':
      return <p className="empty-state">Search for a city to see its weather.</p>;
    case 'loading':
      return <output className="status">Loading weather for {state.city}…</output>;
    case 'error':
      return (
        <p className="alert" role="alert">
          {state.message}
        </p>
      );
    case 'success':
      return (
        <article className="weather-card">
          <h2 className="weather-card__title">{state.name}</h2>
          <p className="weather-card__temp">{formatTemp(state.weather.tempC, state.units)}</p>
          <button className="button" type="button" onClick={onSave} disabled={saveDisabled}>
            Save location
          </button>
        </article>
      );
  }
}
