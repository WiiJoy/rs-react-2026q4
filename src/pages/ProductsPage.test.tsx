import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchProductsApi, type Product } from '../api/productsApi';
import { renderApp } from '../test/testUtils';

vi.mock(import('../api/productsApi'), async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/productsApi')>()),
  fetchProductsApi: vi.fn(),
}));

const mockedFetchProducts = vi.mocked(fetchProductsApi);

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  description: 'desc',
  category: 'cat',
  image: 'img',
  rating: { rate: 4, count: 10 },
});

beforeEach(() => {
  window.localStorage.clear();
  mockedFetchProducts.mockReset();
  mockedFetchProducts.mockResolvedValue([]);
});

describe('ProductsPage — catalog rendering', () => {
  it('shows a loading indicator while the catalog request is in flight', () => {
    mockedFetchProducts.mockReturnValue(new Promise<Product[]>(() => {}));
    renderApp();
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('renders the product grid after the catalog arrives', async () => {
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10), makeProduct(2, 100)]);
    renderApp();
    expect(await screen.findByRole('heading', { name: 'Product 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Product 2' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('$10.00')).toBeInTheDocument();
  });

  it('shows a fallback message for an empty catalog', async () => {
    renderApp();
    expect(await screen.findByText(/catalog is empty/iu)).toBeInTheDocument();
  });
});

describe('ProductsPage — add to cart', () => {
  it('clicking Add updates the badge and swaps the button for a stepper', async () => {
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10)]);
    const { user } = renderApp();
    await user.click(await screen.findByRole('button', { name: /add to cart/iu }));

    expect(screen.queryByRole('button', { name: /add to cart/iu })).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Increase quantity of Product 1' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrease quantity of Product 1' })).toBeDisabled();
    expect(screen.getByRole('link', { name: /корзина/iu })).toHaveTextContent('1 · $10.00');
  });

  it('stepper + raises the quantity and the badge total', async () => {
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10)]);
    const { user } = renderApp();
    await user.click(await screen.findByRole('button', { name: /add to cart/iu }));
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Product 1' }));

    expect(screen.getByRole('link', { name: /корзина/iu })).toHaveTextContent('2 · $20.00');
  });
});

describe('ProductsPage — API failure', () => {
  it('shows the message with a Retry button, and Retry restores the grid', async () => {
    mockedFetchProducts.mockRejectedValue(new Error('Network down'));
    const { user } = renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');

    mockedFetchProducts.mockResolvedValueOnce([makeProduct(1, 10)]);
    await user.click(screen.getByRole('button', { name: /retry/iu }));
    expect(await screen.findByRole('heading', { name: 'Product 1' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
