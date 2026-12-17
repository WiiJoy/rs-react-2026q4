import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';

function renderApp(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Routing skeleton', () => {
  it('renders the list page at /', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /characters/iu })).toBeInTheDocument();
  });

  it('renders the about page at /about', () => {
    renderApp('/about');
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
  });

  it('renders the detail page for /character/:id', () => {
    renderApp('/character/5');
    expect(screen.getByText(/id: 5/iu)).toBeInTheDocument();
  });

  it('renders 404 for unknown routes', () => {
    renderApp('/some/unknown/path');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
