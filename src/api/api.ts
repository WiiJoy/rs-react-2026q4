const API_BASE_URL = 'https://rickandmortyapi.com/api';

export interface ApiLocation {
  name: string;
  url: string;
}

export interface Character {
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

interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersResponse {
  info: PageInfo;
  results: Character[];
}

export async function fetchCharacters(
  page: number,
  name = '',
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const query = new URLSearchParams({ page: String(page) });
  if (name !== '') {
    query.set('name', name);
  }

  const response = await fetch(`${API_BASE_URL}/character?${query.toString()}`, { signal });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }

  return (await response.json()) as CharactersResponse;
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (isErrorBody(body)) {
      return body.error;
    }
  } catch {
    // If the response body is not JSON, we fall back to the status message below
  }
  return `Request failed with status ${response.status}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isErrorBody(body: unknown): body is { error: string } {
  return isRecord(body) && typeof body.error === 'string';
}

export async function fetchCharacter(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_BASE_URL}/character/${id}`, { signal });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }

  return (await response.json()) as Character;
}
