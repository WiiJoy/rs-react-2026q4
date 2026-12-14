import { useEffect } from 'react';

import type { SearchState } from './types';
import { fetchWeatherByCity } from './weatherApi';

export function useCityWeather(current: SearchState, onResult: (state: SearchState) => void): void {
  useEffect(() => {
    if (current.status !== 'loading') return;
    let ignore = false;
    fetchWeatherByCity(current.city)
      .then((result) => {
        if (ignore) return;
        onResult({
          status: 'success',
          name: result.name,
          latitude: result.latitude,
          longitude: result.longitude,
          units: current.units,
          weather: result.weather,
        });
      })
      .catch((error: unknown) => {
        if (ignore) return;
        onResult({
          status: 'error',
          message: error instanceof Error ? error.message : 'Something went wrong',
        });
      });
    return () => {
      ignore = true;
    };
  }, [current, onResult]);
}
