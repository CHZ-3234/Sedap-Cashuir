import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  creating: false,
}

function mapError(error) {
  if (!error.response) {
    return "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."
  }
  if (error.response.status === 401) {
    return 'Sessiya muddati tugagan. Tizimdan chiqib, qayta kiring.'
  }
  return error.response.data?.error || 'Amalni bajarishda xatolik yuz berdi.'
}

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders')
      if (Array.isArray(data)) return data
      return data?.orders || data?.data || []
    } catch (error) {
      return rejectWithValue(mapError(error))
    }
  },
)

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/orders', payload)
      return data
    } catch (error) {
      return rejectWithValue(mapError(error))
    }
  },
)

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status })
      return data
    } catch (error) {
      return rejectWithValue(mapError(error))
    }
  },
)

function isToday(value) {
  if (!value) return false
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrdersError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Buyurtmalarni olib bo\'lmadi'
      })
      .addCase(createOrder.pending, (state) => {
        state.creating = true
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.creating = false
        state.items.unshift(action.payload)
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.creating = false
        state.error = action.payload
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex(
          (item) => item.id === action.payload.id,
        )
        if (idx !== -1) state.items[idx] = action.payload
      })
  },
})

export const { clearOrdersError } = ordersSlice.actions
export default ordersSlice.reducer

export const selectOrders = (state) => state.orders.items
export const selectOrdersStatus = (state) => state.orders.status
export const selectOrderError = (state) => state.orders.error
export const selectCreatingOrder = (state) => state.orders.creating

export const selectNewOrders = createSelector([selectOrders], (items) =>
  items.filter((order) => order.status === 'pending' && isToday(order.orderedAt)),
)

export const selectCookingOrders = createSelector([selectOrders], (items) =>
  items.filter(
    (order) => order.status === 'preparing' && isToday(order.orderedAt),
  ),
)

export const selectReadyOrders = createSelector([selectOrders], (items) =>
  items.filter((order) => order.status === 'ready' && isToday(order.orderedAt)),
)

export const selectTodayHistory = createSelector([selectOrders], (items) =>
  items
    .filter(
      (order) =>
        ['completed', 'cancelled'].includes(order.status) &&
        isToday(order.orderedAt),
    )
    .sort((a, b) => new Date(b.orderedAt) - new Date(a.orderedAt)),
)
