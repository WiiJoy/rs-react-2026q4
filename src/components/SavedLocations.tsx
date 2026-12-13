import { formatTemp } from '../temperature';

import type { SavedLocation } from '../types';

interface SavedLocationsProps {
  items: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch?: (id: string) => void;
}

export function SavedLocations({ items, onRemove, onRefetch }: SavedLocationsProps) {
  if (items.length === 0) {
    return <p>No saved locations yet.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <span>{item.name}</span>
          <ItemWeather item={item} />
          {item.status === 'error' && item.error !== undefined && (
            <span role="alert">{item.error}</span>
          )}
          <button
            type="button"
            onClick={() => onRefetch?.(item.id)}
            disabled={onRefetch === undefined}
            aria-label={`Refetch ${item.name}`}
          >
            Refetch
          </button>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.name}`}
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemWeather({ item }: { item: SavedLocation }) {
  if (item.status === 'loading') {
    return <output>Updating…</output>;
  }
  if (item.weather !== undefined) {
    return <span>{formatTemp(item.weather.tempC, item.units)}</span>;
  }
  if (item.status === 'error') {
    return null;
  }
  return <span>No data yet</span>;
}
