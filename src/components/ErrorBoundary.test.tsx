import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { App } from '../App';

let consoleError: MockInstance<typeof console.error>;

const geoLondon = { results: [{ name: 'London', latitude: 51.5072, longitude: -0.1276 }] };
const okResponse = (body: unknown) => ({ ok: true, json: () => Promise.resolve(body) });

beforeEach(() => {
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
  vi.unstubAllGlobals();
});

describe('ErrorBoundary', () => {
  it('shows the fallback and logs the error when a child throws', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /trigger error/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(
      consoleError.mock.calls.some((call) =>
        call.some((arg) => String(arg).includes('ErrorBoundary caught a render error')),
      ),
    ).toBe(true);
  });

  it('restores the app when the user retries', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /trigger error/iu }));
    await screen.findByRole('alert');
    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});

describe('ClearsResults', () => {
  it('clears the current search result when the user retries', async () => {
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
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /trigger error/iu }));
    await screen.findByRole('alert');

    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'London' })).not.toBeInTheDocument();
    expect(screen.getByText(/search for a city to see its weather/iu)).toBeInTheDocument();
  });
});
