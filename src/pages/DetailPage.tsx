import { useParams } from 'react-router';

export function DetailPage() {
  const { id } = useParams();
  return <h2>Detail stub — id: {id}</h2>;
}
