import { expect, type Page, type Route } from '@playwright/test';

interface ApiLocation {
  name: string;
  url: string;
}

interface ApiCharacter {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: ApiLocation;
  location: ApiLocation;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

interface ApiListResponse {
  info: { count: number; pages: number; next: string | null; prev: string | null };
  results: ApiCharacter[];
}

const TOTAL_PAGES = 3;
const PER_PAGE = 2;

export const SEARCH_HIT_QUERY = 'rick';
export const SEARCH_MISS_QUERY = 'nothing';

function makeCharacter(id: number, name: string): ApiCharacter {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'unknown',
    origin: { name: 'Origin', url: '' },
    location: { name: 'Location', url: '' },
    image: '',
    episode: [],
    url: '',
    created: '',
  };
}

function makeListResponse(pageNumber: number): ApiListResponse {
  const results: ApiCharacter[] = [];
  for (let index = 0; index < PER_PAGE; index += 1) {
    const id = (pageNumber - 1) * PER_PAGE + index + 1;
    results.push(makeCharacter(id, `List hero ${pageNumber}-${index + 1}`));
  }
  return {
    info: { count: TOTAL_PAGES * PER_PAGE, pages: TOTAL_PAGES, next: null, prev: null },
    results,
  };
}

function jsonResponse(
  status: number,
  body: unknown,
): { status: number; contentType: string; body: string } {
  return { status, contentType: 'application/json', body: JSON.stringify(body) };
}

export interface ApiCalls {
  urls: string[];
}

export async function installCharacterApi(page: Page): Promise<ApiCalls> {
  const calls: ApiCalls = { urls: [] };

  await page.route('**/api/character**', async (route: Route) => {
    const url = new URL(route.request().url());
    calls.urls.push(url.toString());

    const detailMatch = url.pathname.match(/\/character\/(\d+)$/u);
    if (detailMatch !== null) {
      const id = Number(detailMatch[1]);
      await route.fulfill({ ...jsonResponse(200, makeCharacter(id, `Detail ${id}`)) });
      return;
    }

    const name = url.searchParams.get('name');
    if (name === SEARCH_HIT_QUERY) {
      await route.fulfill({
        ...jsonResponse(200, {
          info: { count: 2, pages: 1, next: null, prev: null },
          results: [makeCharacter(1, 'Rick Sanchez'), makeCharacter(2, 'Rick Prime')],
        }),
      });
      return;
    }
    if (name === SEARCH_MISS_QUERY) {
      await route.fulfill({ ...jsonResponse(404, { error: 'There is nothing here' }) });
      return;
    }

    const pageNumber = Number(url.searchParams.get('page') ?? '1');
    await route.fulfill({ ...jsonResponse(200, makeListResponse(pageNumber)) });
  });

  return calls;
}

export async function openCatalog(page: Page): Promise<ApiCalls> {
  const calls = await installCharacterApi(page);
  await page.goto('/');
  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  return calls;
}
