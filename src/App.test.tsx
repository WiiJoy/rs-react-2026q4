import { afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the starting heading', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) })),
    );

    render(<App />);
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
