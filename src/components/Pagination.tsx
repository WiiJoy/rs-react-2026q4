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
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? (
        <Link className="page-link" to={pageHref(page - 1)}>
          Prev
        </Link>
      ) : (
        <span className="page-link is-disabled" aria-disabled="true">
          Prev
        </span>
      )}
      <span className="page-status">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link className="page-link" to={pageHref(page + 1)}>
          Next
        </Link>
      ) : (
        <span className="page-link is-disabled" aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  );
}
