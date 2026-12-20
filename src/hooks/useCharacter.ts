import { useEffect, useState } from 'react';
import { fetchCharacter } from '../api/api';
import type { Character } from '../api/api';

interface CharacterDetailState {
  character: Character | null;
  isLoading: boolean;
  error: string | null;
}

export function useCharacter(id: string): CharacterDetailState {
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id === '') {
      return;
    }

    const controller = new AbortController();

    const loadCharacter = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchCharacter(id, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        setCharacter(data);
        setIsLoading(false);
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsLoading(false);
      }
    };

    void loadCharacter();

    return () => controller.abort();
  }, [id]);

  return { character, isLoading, error };
}
