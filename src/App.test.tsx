import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import type { Character, CharactersResponse } from './api/api';

function makeCharacter(id: number, name: string): Character {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'unknown',
    origin: { name: '', url: '' },
    location: { name: '', url: '' },
    image: '',
    episode: [],
    url: '',
    created: '',
  };
}

const testPayload: CharactersResponse = {
  info: { count: 2, pages: 2, next: null, prev: null },
  results: [makeCharacter(1, 'Rick Sanchez'), makeCharacter(2, 'Morty Smith')],
};

beforeAll(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(testPayload) })),
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

function renderApp(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Routing skeleton', () => {
  it('renders the list page at / with data loaded', async () => {
    renderApp('/');
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText(/page 1 of 2/iu)).toBeInTheDocument();
  });

  it('renders the about page at /about', () => {
    renderApp('/about');
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
  });

  it('renders the detail page for /character/:id', async () => {
    renderApp('/character/5');
    expect(await screen.findByText(/id: 5/iu)).toBeInTheDocument();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders 404 for unknown routes', () => {
    renderApp('/some/unknown/path');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
