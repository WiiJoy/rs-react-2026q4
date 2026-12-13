import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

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

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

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
