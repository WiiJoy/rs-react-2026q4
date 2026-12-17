import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';

export function ListPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  if (!searchParams.has('page')) {
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    return <Navigate replace to={{ pathname: location.pathname, search: params.toString() }} />;
  }

  return (
    <>
      <h1>Characters</h1>
      <Outlet />
    </>
  );
}
