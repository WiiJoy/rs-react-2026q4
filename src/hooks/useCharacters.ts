import { useEffect, useState } from 'react';
import { fetchCharacters } from '../api/api';
import type { Character } from '../api/api';

export function isValidPage(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

interface CharactersState {
  characters: Character[];
  totalPages: number;
  isLoading: boolean;
  error: string | null;
}

export function useCharacters(page: number, name: string): CharactersState {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isValidPage(page)) {
      return;
    }

    const controller = new AbortController();

    const loadCharacters = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchCharacters(page, name, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        setCharacters(data.results);
        setTotalPages(data.info.pages);
        setIsLoading(false);
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsLoading(false);
      }
    };

    void loadCharacters();

    return () => controller.abort();
  }, [page, name]);

  return { characters, totalPages, isLoading, error };
}
