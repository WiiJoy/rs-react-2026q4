import { useState, type FormEvent } from 'react';

import type { Units } from '../types';

interface SearchBarProps {
  onSubmit?: (query: string, units: Units) => void;
}

export function SearchBar({ onSubmit }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(query.trim(), units);
  };

  const handleUnitsChange = (value: string) => {
    setUnits(value === 'imperial' ? 'imperial' : 'metric');
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <label className="field-label" htmlFor="city-input">
        City
      </label>
      <input
        className="field-input"
        id="city-input"
        type="text"
        placeholder="Enter a city name"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <label className="field-label" htmlFor="units-select">
        Units
      </label>
      <select
        className="field-select"
        id="units-select"
        value={units}
        onChange={(event) => handleUnitsChange(event.target.value)}
      >
        <option value="metric">°C</option>
        <option value="imperial">°F</option>
      </select>
      <button
        className="button"
        type="submit"
        disabled={onSubmit === undefined || query.trim() === ''}
      >
        Search
      </button>
    </form>
  );
}
