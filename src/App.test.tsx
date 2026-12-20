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

type FetchStub = (input: RequestInfo | URL) => Promise<Partial<Response>>;

function routeAwareFetch(input: RequestInfo | URL): Promise<Partial<Response>> {
  const url = String(input);
  const detailId = url.match(/\/character\/([^/?]+)$/u)?.[1];
  const body: unknown =
    detailId === undefined
      ? testListPayload
      : makeCharacter(Number(detailId), `Character ${detailId}`);
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
}

const fetchMock = vi.fn<FetchStub>(routeAwareFetch);

beforeAll(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockImplementation(routeAwareFetch);
  fetchMock.mockClear();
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

function stubListError(status: number, body: unknown): void {
  fetchMock.mockResolvedValueOnce({ ok: false, status, json: () => Promise.resolve(body) });
}

async function expectListError(text: string): Promise<void> {
  expect(await screen.findByRole('alert')).toHaveTextContent(text);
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

  it('surfaces a 404 error body in the detail panel for an unknown id', async () => {
    fetchMock.mockImplementation((input: RequestInfo | URL): Promise<Partial<Response>> => {
      const url = String(input);
      const isDetail = /\/character\/\d+$/u.test(url);
      return Promise.resolve(
        isDetail
          ? {
              ok: false,
              status: 404,
              json: () => Promise.resolve({ error: 'Character not found' }),
            }
          : { ok: true, status: 200, json: () => Promise.resolve(testListPayload) },
      );
    });

    renderApp('/character/99?page=1');

    await screen.findByText('Rick Sanchez');
    await expectListError('Failed to load character: Character not found');
  });
});

describe('Search', () => {
  it('refetches with the search query and resets to page 1 on submit', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2');
    await screen.findByText('Rick Sanchez');

    await user.type(screen.getByRole('searchbox'), 'rick{enter}');

    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringContaining('page=1&name=rick'),
      expect.anything(),
    );
  });
});

describe('Pagination', () => {
  it('keeps the canonical page in rendered links', async () => {
    renderApp('/');
    await screen.findByText('Rick Sanchez');

    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toHaveAttribute(
      'href',
      '/character/1?page=1',
    );
  });

  it('renders edge pagination: no Prev on page 1, Next points to page 2', async () => {
    renderApp('/');
    await screen.findByText('Rick Sanchez');

    expect(screen.queryByRole('link', { name: 'Prev' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('href', '/?page=2');
  });

  it('navigates to the next page: fetch, indicator and Prev link follow', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByText('Rick Sanchez');

    await user.click(screen.getByRole('link', { name: 'Next' }));

    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringContaining('character?page=2'),
      expect.anything(),
    );
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Prev' })).toHaveAttribute('href', '/?page=1');
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
  });
});

describe('Page guard', () => {
  it('canonicalizes invalid pages to page 1', async () => {
    for (const badPage of ['abc', '0', '-3', '1.5']) {
      const view = renderApp(`/?page=${badPage}`);

      expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining('character?page=1'),
        expect.anything(),
      );

      view.unmount();
    }
  });

  it('serves a bare deep link /character/:id via the list at page 1 and the detail', async () => {
    renderApp('/character/5');

    expect(await screen.findByText('Character 5')).toBeInTheDocument();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('character?page=1'),
      expect.anything(),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/character/5'),
      expect.anything(),
    );
  });
});

describe('API error handling', () => {
  it('shows the API error body message on a 500', async () => {
    stubListError(500, { error: 'Server exploded' });
    renderApp('/');
    await expectListError('Failed to load characters: Server exploded');
  });

  it('falls back to the status message when the error body has no error field', async () => {
    stubListError(500, { foo: 'bar' });
    renderApp('/');
    await expectListError('Request failed with status 500');
  });

  it('falls back to the status message when the error body is not JSON', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: () => Promise.reject(new SyntaxError('Unexpected token')),
    });
    renderApp('/');
    await expectListError('Request failed with status 503');
  });

  it('shows the thrown error message on a network failure', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network down'));
    renderApp('/');
    await expectListError('Failed to load characters: Network down');
  });
});
