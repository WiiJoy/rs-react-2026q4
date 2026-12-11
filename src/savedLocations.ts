import type { SavedLocation, Units, Weather } from './types';

export type SavedAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetchStart'; id: string }
  | { type: 'refetchSuccess'; id: string; weather: Weather }
  | { type: 'refetchError'; id: string; error: string };

export interface LocationKey {
  latitude: number;
  longitude: number;
  units: Units;
}

export function sameLocation(a: LocationKey, b: LocationKey): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude && a.units === b.units;
}

export function isSaved(saved: SavedLocation[], candidate: LocationKey): boolean {
  return saved.some((item) => sameLocation(item, candidate));
}

function updateItem(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  if (!state.some((item) => item.id === id)) return state;

  return state.map((item) => (item.id === id ? update(item) : item));
}

function assertNever(value: never): never {
  throw new Error(`Unhandled action type: ${JSON.stringify(value)}`);
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add':
      return isSaved(state, action.location) ? state : [...state, action.location];

    case 'remove': {
      const exists = state.some((item) => item.id === action.id);
      return exists ? state.filter((item) => item.id !== action.id) : state;
    }

    case 'refetchStart':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));

    case 'refetchSuccess':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'success',
        weather: action.weather,
        error: undefined,
      }));

    case 'refetchError':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'error',
        error: action.error,
      }));

    default:
      return assertNever(action);
  }
}
