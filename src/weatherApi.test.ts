import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentWeather, fetchWeatherByCity } from './weatherApi';

const geoLondon = { results: [{ name: 'London', latitude: 51.5072, longitude: -0.1276 }] };
const forecastLondon = { current: { temperature_2m: 22.4, weather_code: 61 } };

const okResponse = (body: unknown) => ({ ok: true, json: () => Promise.resolve(body) });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchWeatherByCity', () => {
  it('resolves a found city with domain-shaped weather', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(okResponse(geoLondon))
        .mockResolvedValueOnce(okResponse(forecastLondon)),
    );

    const result = await fetchWeatherByCity('London');

    expect(result).toEqual({
      name: 'London',
      latitude: 51.5072,
      longitude: -0.1276,
      weather: { tempC: 22.4, code: 61, fetchedAt: expect.any(Number) },
    });
  });

  it('chains geocoding into forecast with the resolved coordinates', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(okResponse(geoLondon))
      .mockResolvedValueOnce(okResponse(forecastLondon));
    vi.stubGlobal('fetch', fetchMock);

    await fetchWeatherByCity('London');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toContain('name=London&count=1');
    expect(fetchMock.mock.calls[1][0]).toContain('latitude=51.5072');
  });
});

describe('fetchWeatherByCity - failures', () => {
  it('reports an empty geocoding answer as a not-found city', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({ results: [] })));

    await expect(fetchWeatherByCity('Londo')).rejects.toThrow('City "Londo" not found');
  });

  it('reports a network failure in human words', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(fetchWeatherByCity('London')).rejects.toThrow('Network error');
  });

  it('reports a non-OK response in human words', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, json: () => Promise.resolve({}) }),
    );

    await expect(fetchWeatherByCity('London')).rejects.toThrow('unavailable');
  });
});

describe('fetchCurrentWeather', () => {
  it('maps the forecast payload to Weather', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse(forecastLondon)));

    const weather = await fetchCurrentWeather(51.5072, -0.1276);

    expect(weather).toEqual({ tempC: 22.4, code: 61, fetchedAt: expect.any(Number) });
  });
});

describe('unexpected responses', () => {
  it('reports an unparsable body as an unexpected response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new SyntaxError('Unexpected token < in JSON')),
      }),
    );

    await expect(fetchWeatherByCity('London')).rejects.toThrow('unexpected response');
  });

  it('reports a malformed geocoding entry as an unexpected response', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(okResponse({ results: [{ latitude: 51.5072, longitude: -0.1276 }] })),
    );

    await expect(fetchWeatherByCity('London')).rejects.toThrow('unexpected response');
  });

  it('reports a malformed current payload as an unexpected response', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(okResponse({ current: { temperature_2m: 'warm', weather_code: 61 } })),
    );

    await expect(fetchCurrentWeather(51.5072, -0.1276)).rejects.toThrow('unexpected response');
  });
});
