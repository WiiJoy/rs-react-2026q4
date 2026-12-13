import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { WeatherCard } from './WeatherCard';
import type { SearchState } from '../types';

const success: SearchState = {
  status: 'success',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  weather: { tempC: 22, code: 61, fetchedAt: 1_700_000_000_000 },
};

const props = {
  saveDisabled: false,
  onSave: vi.fn(),
};

describe('WeatherCard', () => {
  it('invites to search in idle state', () => {
    render(<WeatherCard state={{ status: 'idle' }} {...props} />);
    expect(screen.getByText(/search for a city/iu)).toBeInTheDocument();
  });

  it('shows a loading indicator with the queried city', () => {
    render(
      <WeatherCard state={{ status: 'loading', city: 'London', units: 'metric' }} {...props} />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('London');
  });

  it('shows a human-readable error', () => {
    render(<WeatherCard state={{ status: 'error', message: 'City not found' }} {...props} />);
    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });

  it('renders the weather and a Save button on success', () => {
    render(<WeatherCard state={success} {...props} />);
    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('22°C')).toBeInTheDocument();
  });

  it('calls onSave when Save is clicked', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<WeatherCard state={success} saveDisabled={false} onSave={onSave} />);
    await user.click(screen.getByRole('button', { name: 'Save location' }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('disables Save when the location is already saved', () => {
    render(<WeatherCard state={success} {...props} saveDisabled />);
    expect(screen.getByRole('button', { name: 'Save location' })).toBeDisabled();
  });
});
