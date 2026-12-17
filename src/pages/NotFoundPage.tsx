import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section>
      <h1>404 — page not found</h1>
      <p>There is nothing at this address.</p>
      <Link to="/">Back to catalog</Link>
    </section>
  );
}
