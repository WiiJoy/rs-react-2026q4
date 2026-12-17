import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import { isValidPage, useCharacters } from '../hooks/useCharacters';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';

export function ListPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const rawPage = searchParams.get('page');
  const parsedPage = rawPage === null ? Number.NaN : Number(rawPage);
  const isPageValid = isValidPage(parsedPage);
  const { characters, totalPages, isLoading, error } = useCharacters(parsedPage);

  if (!isPageValid) {
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    return <Navigate replace to={{ pathname: location.pathname, search: params.toString() }} />;
  }

  return (
    <>
      <h1>Characters</h1>
      <section>
        {isLoading && <output>Loading characters…</output>}
        {!isLoading && error !== null && <p role="alert">Failed to load characters: {error}</p>}
        {!isLoading && error === null && (
          <>
            <CharacterList characters={characters} />
            <Pagination page={parsedPage} totalPages={totalPages} />
          </>
        )}
      </section>
      <Outlet />
    </>
  );
}
