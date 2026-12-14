import type { Weather } from './types';

export interface CityWeather {
  name: string;
  latitude: number;
  longitude: number;
  weather: Weather;
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function fetchJson(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error('Network error — could not reach the weather service');
  }
  if (!response.ok) {
    throw new Error('Weather service is unavailable');
  }
  try {
    return await response.json();
  } catch {
    throw new Error('Weather service returned an unexpected response');
  }
}

function parseCity(data: unknown, query: string): Omit<CityWeather, 'weather'> {
  const results = isRecord(data) ? data.results : undefined;
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`City "${query}" not found`);
  }
  const first = results[0];
  if (
    !isRecord(first) ||
    typeof first.name !== 'string' ||
    typeof first.latitude !== 'number' ||
    typeof first.longitude !== 'number'
  ) {
    throw new Error('Weather service returned an unexpected response');
  }
  return { name: first.name, latitude: first.latitude, longitude: first.longitude };
}

function parseWeather(data: unknown): Weather {
  const current = isRecord(data) ? data.current : undefined;
  if (
    !isRecord(current) ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.weather_code !== 'number'
  ) {
    throw new Error('Weather service returned an unexpected response');
  }
  return { tempC: current.temperature_2m, code: current.weather_code, fetchedAt: Date.now() };
}

export async function fetchCurrentWeather(latitude: number, longitude: number): Promise<Weather> {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`;
  return parseWeather(await fetchJson(url));
}

export async function fetchWeatherByCity(query: string): Promise<CityWeather> {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=1`;
  const city = parseCity(await fetchJson(url), query);
  return { ...city, weather: await fetchCurrentWeather(city.latitude, city.longitude) };
}
