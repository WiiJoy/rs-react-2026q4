import { useLocation, useNavigate, useParams } from 'react-router';
import { useCharacter } from '../hooks/useCharacter';

export function DetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { character, isLoading, error } = useCharacter(id ?? '');

  const closeDetail = (): void => {
    navigate({ pathname: '/', search: location.search });
  };

  return (
    <aside>
      <button type="button" onClick={closeDetail}>
        Close
      </button>
      {isLoading && <output>Loading character…</output>}
      {!isLoading && error !== null && <p role="alert">Failed to load character: {error}</p>}
      {!isLoading && error === null && character !== null && (
        <>
          <h2>{character.name}</h2>
          <img src={character.image} alt={character.name} />
          <p>Status: {character.status}</p>
          <p>Species: {character.species}</p>
          <p>Origin: {character.origin.name}</p>
          <p>Location: {character.location.name}</p>
        </>
      )}
    </aside>
  );
}
