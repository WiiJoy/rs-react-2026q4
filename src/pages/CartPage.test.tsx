import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchProductsApi, type Product } from '../api/productsApi';
import { CART_STORAGE_KEY } from '../store/cartStorage';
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

const seedCart = (items: Array<{ productId: number; quantity: number }>): void => {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

beforeEach(() => {
  window.localStorage.clear();
  mockedFetchProducts.mockReset();
  mockedFetchProducts.mockResolvedValue([]);
});

describe('CartPage — empty cart', () => {
  it('shows the fallback and a link back to the catalog', async () => {
    const { user } = renderApp('/cart');
    expect(screen.getByText(/корзина пуста/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /к товарам/iu }));
    expect(await screen.findByText(/catalog is empty/iu)).toBeInTheDocument();
  });
});

describe('CartPage — cart restored from storage', () => {
  it('renders seeded lines joined with the catalog: storage -> preloadedState -> join -> UI', async () => {
    seedCart([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10), makeProduct(2, 100)]);
    renderApp('/cart');

    expect(await screen.findByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 2')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('$20.00')).toBeInTheDocument();
    expect(screen.getByText(/итого/iu)).toHaveTextContent('$120.00');
    expect(screen.getByRole('link', { name: /корзина/iu })).toHaveTextContent('3 · $120.00');
  });

  it('stepper + updates the line, the total and the badge', async () => {
    seedCart([{ productId: 1, quantity: 1 }]);
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10)]);
    const { user } = renderApp('/cart');
    await user.click(await screen.findByRole('button', { name: 'Increase quantity of Product 1' }));

    expect(screen.getByText(/итого/iu)).toHaveTextContent('$20.00');
    expect(screen.getByRole('link', { name: /корзина/iu })).toHaveTextContent('2 · $20.00');
  });

  it('remove drops the line and an emptied cart returns to the fallback', async () => {
    seedCart([{ productId: 1, quantity: 2 }]);
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10)]);
    const { user } = renderApp('/cart');
    await user.click(await screen.findByRole('button', { name: 'Remove Product 1 from cart' }));

    expect(screen.getByText(/корзина пуста/iu)).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /корзина/iu })).toHaveTextContent('0 · $0.00');
  });
});
