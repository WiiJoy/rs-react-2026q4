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
    <aside className="detail-panel">
      <button className="button" type="button" onClick={closeDetail}>
        Close
      </button>
      {isLoading && <output className="status">Loading character…</output>}
      {!isLoading && error !== null && (
        <p className="alert" role="alert">
          Failed to load character: {error}
        </p>
      )}
      {!isLoading && error === null && character !== null && (
        <>
          <h2 className="detail-name">{character.name}</h2>
          <img className="detail-image" src={character.image} alt={character.name} />
          <p className="detail-row">Status: {character.status}</p>
          <p className="detail-row">Species: {character.species}</p>
          <p className="detail-row">Origin: {character.origin.name}</p>
          <p className="detail-row">Location: {character.location.name}</p>
        </>
      )}
    </aside>
  );
}
