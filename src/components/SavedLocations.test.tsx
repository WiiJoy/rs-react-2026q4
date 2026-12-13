import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SavedLocations } from './SavedLocations';
import type { SavedLocation } from '../types';

const makeItem = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'id-london',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  weather: { tempC: 22, code: 61, fetchedAt: 1_700_000_000_000 },
  status: 'success',
  ...overrides,
});

describe('SavedLocations - rendering', () => {
  it('shows an empty-state message when there are no items', () => {
    render(<SavedLocations items={[]} onRemove={vi.fn()} />);
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('renders the temperature in the units of each item', () => {
    render(<SavedLocations items={[makeItem({ units: 'imperial' })]} onRemove={vi.fn()} />);
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('72°F')).toBeInTheDocument();
  });
});

describe('SavedLocations - weather slot by status', () => {
  it('shows cached weather in idle state like in success', () => {
    render(<SavedLocations items={[makeItem({ status: 'idle' })]} onRemove={vi.fn()} />);
    expect(screen.getByText('22°C')).toBeInTheDocument();
  });

  it('shows "No data yet" for an idle item without weather', () => {
    render(
      <SavedLocations
        items={[makeItem({ status: 'idle', weather: undefined })]}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getByText('No data yet')).toBeInTheDocument();
  });

  it('shows the last known weather next to the error', () => {
    render(
      <SavedLocations
        items={[makeItem({ status: 'error', error: 'Timeout' })]}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getByText('22°C')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Timeout');
  });

  it('shows only the error when there is no cached weather', () => {
    render(
      <SavedLocations
        items={[makeItem({ status: 'error', error: 'Timeout', weather: undefined })]}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Timeout');
    expect(screen.queryByText('No data yet')).not.toBeInTheDocument();
  });

  it('shows an in-row updating indicator while loading', () => {
    render(<SavedLocations items={[makeItem({ status: 'loading' })]} onRemove={vi.fn()} />);
    expect(screen.getByRole('status')).toHaveTextContent('Updating');
  });
});

describe('SavedLocations - actions', () => {
  it('calls onRemove with the item id', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<SavedLocations items={[makeItem()]} onRemove={onRemove} />);
    await user.click(screen.getByRole('button', { name: 'Remove London' }));
    expect(onRemove).toHaveBeenCalledWith('id-london');
  });

  it('calls onRefetch with the item id when wired', async () => {
    const user = userEvent.setup();
    const onRefetch = vi.fn();
    render(<SavedLocations items={[makeItem()]} onRemove={vi.fn()} onRefetch={onRefetch} />);
    await user.click(screen.getByRole('button', { name: 'Refetch London' }));
    expect(onRefetch).toHaveBeenCalledWith('id-london');
  });

  it('disables Refetch when no handler is wired', () => {
    render(<SavedLocations items={[makeItem()]} onRemove={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Refetch London' })).toBeDisabled();
  });
});
