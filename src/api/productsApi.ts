export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

const API_URL = 'https://fakestoreapi.com/products';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isProduct = (value: unknown): value is Product =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.title === 'string' &&
  typeof value.price === 'number' &&
  typeof value.description === 'string' &&
  typeof value.category === 'string' &&
  typeof value.image === 'string' &&
  isRecord(value.rating) &&
  typeof value.rating.rate === 'number' &&
  typeof value.rating.count === 'number';

const isProductList = (value: unknown): value is Product[] =>
  Array.isArray(value) && value.every((item) => isProduct(item));

export const toErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong';
};

export const fetchProductsApi = async (): Promise<Product[]> => {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`FakeStore API responded with HTTP ${response.status}`);
  }
  const data: unknown = await response.json();
  if (!isProductList(data)) {
    throw new Error('FakeStore API returned an unexpected response');
  }
  return data;
};
