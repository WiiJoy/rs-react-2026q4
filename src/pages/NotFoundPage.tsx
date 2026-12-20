import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="not-found">
      <h1 className="page-title">404 — page not found</h1>
      <p className="not-found-text">There is nothing at this address.</p>
      <Link className="button" to="/">
        Back to catalog
      </Link>
    </section>
  );
}
