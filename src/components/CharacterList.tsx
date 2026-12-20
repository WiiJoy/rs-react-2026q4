import { Link, useLocation } from 'react-router';
import type { Character } from '../api/api';

interface CharacterListProps {
  characters: Character[];
}

export function CharacterList({ characters }: CharacterListProps) {
  const location = useLocation();

  return (
    <ul className="character-grid">
      {characters.map((character) => (
        <li className="character-card" key={character.id}>
          <Link
            className="character-link"
            to={{ pathname: `/character/${character.id}`, search: location.search }}
          >
            {character.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
