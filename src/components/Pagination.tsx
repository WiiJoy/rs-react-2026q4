import { Link, useLocation, useSearchParams } from 'react-router';

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const pageHref = (target: number): { pathname: string; search: string } => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(target));
    return { pathname: location.pathname, search: params.toString() };
  };

  return (
    <nav aria-label="Pagination">
      {page > 1 ? (
        <Link to={pageHref(page - 1)}>Prev</Link>
      ) : (
        <span aria-disabled="true">Prev</span>
      )}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link to={pageHref(page + 1)}>Next</Link>
      ) : (
        <span aria-disabled="true">Next</span>
      )}
    </nav>
  );
}
