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
      return <p>Search for a city to see its weather.</p>;
    case 'loading':
      return <output>Loading weather for {state.city}…</output>;
    case 'error':
      return <p role="alert">{state.message}</p>;
    case 'success':
      return (
        <article>
          <h2>{state.name}</h2>
          <p>{formatTemp(state.weather.tempC, state.units)}</p>
          <button type="button" onClick={onSave} disabled={saveDisabled}>
            Save location
          </button>
        </article>
      );
  }
}
