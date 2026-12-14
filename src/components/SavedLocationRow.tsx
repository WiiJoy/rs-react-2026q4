import { useEffect } from 'react';

import { formatTemp } from '../temperature';
import type { SavedLocation, Weather } from '../types';
import { fetchCurrentWeather } from '../weatherApi';

interface SavedLocationRowProps {
  item: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch?: (id: string) => void;
  onResult?: (id: string, weather: Weather) => void;
  onError?: (id: string, message: string) => void;
}

export function SavedLocationRow({
  item,
  onRemove,
  onRefetch,
  onResult,
  onError,
}: SavedLocationRowProps) {
  useEffect(() => {
    if (item.status !== 'loading' || onResult === undefined) return;
    let ignore = false;
    fetchCurrentWeather(item.latitude, item.longitude)
      .then((weather) => {
        if (!ignore) onResult?.(item.id, weather);
      })
      .catch((error: unknown) => {
        if (ignore) return;
        onError?.(item.id, error instanceof Error ? error.message : 'Something went wrong');
      });
    return () => {
      ignore = true;
    };
  }, [item, onResult, onError]);

  return (
    <li className="saved-list__item">
      <span className="saved-list__name">{item.name}</span>
      <ItemWeather item={item} />
      {item.status === 'error' && item.error !== undefined && (
        <span className="alert" role="alert">
          {item.error}
        </span>
      )}
      <RowActions item={item} onRemove={onRemove} onRefetch={onRefetch} />
    </li>
  );
}

function RowActions({
  item,
  onRemove,
  onRefetch,
}: {
  item: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch?: (id: string) => void;
}) {
  return (
    <>
      <button
        className="button"
        type="button"
        onClick={() => onRefetch?.(item.id)}
        disabled={onRefetch === undefined}
        aria-label={`Refetch ${item.name}`}
      >
        Refetch
      </button>
      <button
        className="button"
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.name}`}
      >
        Remove
      </button>
    </>
  );
}

function ItemWeather({ item }: { item: SavedLocation }) {
  if (item.status === 'loading') {
    return <output className="status">Updating…</output>;
  }
  if (item.weather !== undefined) {
    return <span className="saved-list__temp">{formatTemp(item.weather.tempC, item.units)}</span>;
  }
  if (item.status === 'error') {
    return null;
  }
  return <span className="saved-list__temp saved-list__temp--empty">No data yet</span>;
}
