import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchProductsApi, toErrorMessage, type Product } from '../api/productsApi';
import type { RootState } from './store';

type ProductsStatus = 'idle' | 'loading' | 'success' | 'error';

interface ProductsState {
  items: Product[];
  status: ProductsStatus;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { state: RootState; rejectValue: string }
>(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProductsApi();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
  {
    condition: (_, { getState }) => getState().products.status !== 'loading',
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'success';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload ?? action.error.message ?? 'Failed to load products';
      });
  },
});

export const selectProducts = (state: RootState): Product[] => state.products.items;
export const selectProductsStatus = (state: RootState): ProductsStatus => state.products.status;
export const selectProductsError = (state: RootState): string | null => state.products.error;

export default productsSlice.reducer;
