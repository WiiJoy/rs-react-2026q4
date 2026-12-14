import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App';
import { SAVED_LOCATIONS_KEY } from './savedLocations';
import { readLocalStorage } from './useLocalStorage';
import type { SavedLocation } from './types';

const london: SavedLocation = {
  id: 'id-london',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  weather: { tempC: 22, code: 61, fetchedAt: 1_700_000_000_000 },
  status: 'success',
};

const geoLondon = { results: [{ name: 'London', latitude: 51.5072, longitude: -0.1276 }] };
const geoParis = { results: [{ name: 'Paris', latitude: 48.8566, longitude: 2.3522 }] };
const forecastParis = { current: { temperature_2m: 18, weather_code: 0 } };

const okResponse = (body: unknown) => ({ ok: true, json: () => Promise.resolve(body) });

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  window.localStorage.clear();
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  expect(consoleError).not.toHaveBeenCalled();
  consoleError.mockRestore();
  vi.unstubAllGlobals();
});

describe('App - layout and persistence', () => {
  it('renders the heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('hydrates the saved list from localStorage', () => {
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([london]));
    render(<App />);
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('22°C')).toBeInTheDocument();
  });

  it('persists removal across remounts (read → write → read)', async () => {
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([london]));
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Remove London' }));
    expect(screen.queryByText('London')).not.toBeInTheDocument();
    expect(readLocalStorage(SAVED_LOCATIONS_KEY)).toEqual([]);

    unmount();
    render(<App />);
    expect(screen.queryByText('London')).not.toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});

describe('App - search flow', () => {
  it('searches on submit, shows the weather and saves the city', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(okResponse(geoLondon))
        .mockResolvedValueOnce(okResponse({ current: { temperature_2m: 22.4, weather_code: 61 } })),
    );
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText('City'), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('22°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    expect(screen.getByRole('button', { name: 'Remove London' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save location' })).toBeDisabled();
    expect(readLocalStorage(SAVED_LOCATIONS_KEY)).toEqual([
      expect.objectContaining({ name: 'London', status: 'success' }),
    ]);
  });

  it('shows a human error when the city is not found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({ results: [] })));
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText('City'), 'Londo');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City "Londo" not found');
  });
});

describe('App - stale response', () => {
  it('lets the latest search win when an older one answers later', async () => {
    const londonGeo = deferred<unknown>();
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => londonGeo.promise)
      .mockResolvedValueOnce(okResponse(geoParis))
      .mockResolvedValueOnce(okResponse(forecastParis))
      .mockResolvedValueOnce(okResponse({ current: { temperature_2m: 99, weather_code: 0 } }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText('City'), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await user.clear(screen.getByLabelText('City'));
    await user.type(screen.getByLabelText('City'), 'Paris');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByRole('heading', { name: 'Paris' })).toBeInTheDocument();

    await act(async () => {
      londonGeo.resolve(okResponse(geoLondon));
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    });

    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'London' })).not.toBeInTheDocument();
  });
});

describe('App - unmount', () => {
  it('ignores a pending search that resolves after unmount', async () => {
    const londonGeo = deferred<unknown>();
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => londonGeo.promise)
      .mockResolvedValueOnce(okResponse({ current: { temperature_2m: 22.4, weather_code: 61 } }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    const { unmount } = render(<App />);
    await user.type(screen.getByLabelText('City'), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByRole('status')).toHaveTextContent('London');

    unmount();
    await act(async () => {
      londonGeo.resolve(okResponse(geoLondon));
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    });
  });
});

describe('App - refetch', () => {
  it('refetches a saved location by coordinates without geocoding', async () => {
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([london]));
    const fetchMock = vi
      .fn()
      .mockResolvedValue(okResponse({ current: { temperature_2m: 25.6, weather_code: 0 } }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(<App />);
    expect(screen.getByText('22°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Refetch London' }));

    expect(await screen.findByText('26°C')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('latitude=51.5072');
  });

  it('reports a failed refetch and keeps the cached weather on screen', async () => {
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([london]));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const user = userEvent.setup();

    render(<App />);
    expect(screen.getByText('22°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Refetch London' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
    expect(screen.getByText('22°C')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
