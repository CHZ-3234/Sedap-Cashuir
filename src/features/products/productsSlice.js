import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

const initialState = {
  items: [],
  categories: [],
  status: 'idle',
  error: null,
}

function mapError() {
  return "Mahsulotlarni yuklab bo'lmadi. Server ishga tushirilganini tekshiring."
}

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ])
      const rawProducts = Array.isArray(productsRes.data) ? productsRes.data : []
      return {
        products: rawProducts.filter((product) => product.available !== false),
        categories: Array.isArray(categoriesRes.data) ? categoriesRes.data : [],
      }
    } catch {
      return rejectWithValue(mapError())
    }
  },
  { condition: (_, { getState }) => getState().products.status !== 'loading' },
)

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.products
        state.categories = action.payload.categories
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || "Xatolik yuz berdi"
      })
  },
})

export default productsSlice.reducer

export const selectProducts = (state) => state.products.items
export const selectCategories = (state) => state.products.categories
export const selectProductsStatus = (state) => state.products.status
export const selectProductsError = (state) => state.products.error
