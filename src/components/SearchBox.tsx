import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import type { FormEvent } from 'react';

export function SearchBox() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const appliedSearch = searchParams.get('search') ?? '';

  const [draft, setDraft] = useState(appliedSearch);
  const [prevAppliedSearch, setPrevAppliedSearch] = useState(appliedSearch);

  if (appliedSearch !== prevAppliedSearch) {
    setPrevAppliedSearch(appliedSearch);
    setDraft(appliedSearch);
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const value = draft.trim();

    const params = new URLSearchParams();
    params.set('page', '1');
    if (value !== '') {
      params.set('search', value);
    }

    navigate({ pathname: '/', search: params.toString() });
  };

  return (
    <form className="search" onSubmit={handleSubmit}>
      <input
        type="search"
        className="search-input"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Search characters"
        aria-label="Search characters"
      />
      <button className="button" type="submit">
        Search
      </button>
    </form>
  );
}
