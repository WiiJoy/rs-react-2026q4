export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export type Weather = { tempC: number; code: number; fetchedAt: number };

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; city: string; units: Units }
  | {
      status: 'success';
      name: string;
      latitude: number;
      longitude: number;
      units: Units;
      weather: Weather;
    }
  | { status: 'error'; message: string };
