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

export const SAVED_LOCATIONS_KEY = 'saved-locations';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isWeather = (value: unknown): value is Weather =>
  isObject(value) &&
  typeof value.tempC === 'number' &&
  typeof value.code === 'number' &&
  typeof value.fetchedAt === 'number';

const isSavedLocation = (value: unknown): value is SavedLocation =>
  isObject(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.latitude === 'number' &&
  typeof value.longitude === 'number' &&
  (value.units === 'metric' || value.units === 'imperial') &&
  (value.status === 'idle' ||
    value.status === 'loading' ||
    value.status === 'success' ||
    value.status === 'error') &&
  (value.weather === undefined || isWeather(value.weather)) &&
  (value.error === undefined || typeof value.error === 'string');

export function initSavedLocations(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is SavedLocation => isSavedLocation(item))
    .map((item) => (item.status === 'loading' ? { ...item, status: 'idle' } : item));
}
