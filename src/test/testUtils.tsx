import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { CartPage } from '../pages/CartPage';
import { ProductsPage } from '../pages/ProductsPage';
import { makeStore } from '../store/store';
import { ThemeProvider } from '../theme/ThemeProvider';

export const renderApp = (route = '/') => {
  const store = makeStore();
  const user = userEvent.setup();

  const view = render(
    <ThemeProvider>
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<ProductsPage />} />
              <Route path="/cart" element={<CartPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>
    </ThemeProvider>,
  );

  return { ...view, store, user };
};
