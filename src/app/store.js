import { combineReducers, configureStore } from '@reduxjs/toolkit'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  createTransform,
  persistReducer,
  persistStore,
} from 'redux-persist'
import authReducer from '@/features/auth/authSlice'
import cartReducer from '@/features/cart/cartSlice'
import ordersReducer from '@/features/orders/ordersSlice'
import productsReducer from '@/features/products/productsSlice'
import shiftReducer from '@/features/shift/shiftSlice'

const storage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) =>
    Promise.resolve(window.localStorage.setItem(key, value)),
  removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
}

const authTransform = createTransform(
  (inboundState) => ({
    user: inboundState.user,
    token: inboundState.token,
  }),
  (outboundState) => ({
    ...outboundState,
    status: 'idle',
    error: null,
  }),
  { whitelist: ['auth'] },
)

const rootReducer = combineReducers({
  auth: authReducer,
  cart: cartReducer,
  orders: ordersReducer,
  products: productsReducer,
  shift: shiftReducer,
})

const persistConfig = {
  key: 'sedap-cashier',
  version: 3,
  storage,
  whitelist: ['auth', 'shift'],
  transforms: [authTransform],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)
