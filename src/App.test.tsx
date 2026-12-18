import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

const testListPayload: CharactersResponse = {
  info: { count: 2, pages: 2, next: null, prev: null },
  results: [makeCharacter(1, 'Rick Sanchez'), makeCharacter(2, 'Morty Smith')],
};

beforeAll(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      const detailId = url.match(/\/character\/([^/?]+)$/u)?.[1];
      const body: unknown =
        detailId === undefined
          ? testListPayload
          : makeCharacter(Number(detailId), `Character ${detailId}`);
      return Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
    }),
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

  it('renders 404 for unknown routes', () => {
    renderApp('/some/unknown/path');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});

describe('Master detail', () => {
  it('loads the detail beside the list for /character/:id', async () => {
    renderApp('/character/5?page=2');
    expect(await screen.findByText('Character 5')).toBeInTheDocument();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('closes the detail and keeps the list', async () => {
    const user = userEvent.setup();
    renderApp('/character/5?page=2');
    expect(await screen.findByText('Character 5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close/iu }));

    expect(screen.queryByText('Character 5')).not.toBeInTheDocument();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
  });
});

describe('Search', () => {
  it('refetches with the search query and resets to page 1 on submit', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2');
    await screen.findByText('Rick Sanchez');

    await user.type(screen.getByRole('searchbox'), 'rick{enter}');

    expect(vi.mocked(fetch)).toHaveBeenLastCalledWith(
      expect.stringContaining('page=1&name=rick'),
      expect.anything(),
    );
  });
});
