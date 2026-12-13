import type { Units } from './types';

export function formatTemp(tempC: number, units: Units): string {
  const value = units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
  const label = units === 'metric' ? '°C' : '°F';
  return `${Math.round(value)}${label}`;
}
