import { afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders header with nav and cart badge', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) })),
    );

    render(<App />);

    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /товары/iu })).toBeInTheDocument();
    const cartLink = screen.getByRole('link', { name: /корзина/iu });
    expect(cartLink).toBeInTheDocument();
    expect(cartLink).toHaveTextContent('0');
  });
});
