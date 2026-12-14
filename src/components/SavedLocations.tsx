import type { SavedLocation, Weather } from '../types';
import { SavedLocationRow } from './SavedLocationRow';

interface SavedLocationsProps {
  items: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch?: (id: string) => void;
  onResult?: (id: string, weather: Weather) => void;
  onError?: (id: string, message: string) => void;
}

export function SavedLocations({
  items,
  onRemove,
  onRefetch,
  onResult,
  onError,
}: SavedLocationsProps) {
  if (items.length === 0) {
    return <p className="empty-state">No saved locations yet.</p>;
  }

  return (
    <ul className="saved-list">
      {items.map((item) => (
        <SavedLocationRow
          key={item.id}
          item={item}
          onRemove={onRemove}
          onRefetch={onRefetch}
          onResult={onResult}
          onError={onError}
        />
      ))}
    </ul>
  );
}
