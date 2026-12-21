import { createSlice } from '@reduxjs/toolkit'
import { fetchProducts } from '@/features/products/productsSlice'
import { getProductPricing } from '@/utils/discounts'

const initialState = {
  items: [],
}

function applyProductPricing(item, product) {
  const pricing = getProductPricing(product)
  return {
    ...item,
    name: product.name ?? item.name,
    price: pricing.finalPrice,
    originalPrice: pricing.originalPrice,
    discount: pricing.discount,
    image: product.image || item.image || '',
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const product = action.payload
      const existing = state.items.find((item) => item.id === product.id)

      if (existing) {
        Object.assign(existing, applyProductPricing(existing, product), {
          quantity: existing.quantity + 1,
        })
        return
      }

      state.items.push(
        applyProductPricing(
          {
            id: product.id,
            ingredients: Array.isArray(product.ingredients)
              ? product.ingredients
              : [],
            removedIngredients: [],
            note: '',
            quantity: 1,
          },
          product,
        ),
      )
    },
    increaseQuantity: (state, action) => {
      const item = state.items.find((entry) => entry.id === action.payload)
      if (item) item.quantity += 1
    },
    decreaseQuantity: (state, action) => {
      const item = state.items.find((entry) => entry.id === action.payload)
      if (!item) return

      if (item.quantity > 1) {
        item.quantity -= 1
        return
      }

      state.items = state.items.filter((entry) => entry.id !== action.payload)
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    toggleIngredient: (state, action) => {
      const { id, ingredient } = action.payload
      const item = state.items.find((entry) => entry.id === id)
      if (!item) return
      if (!Array.isArray(item.removedIngredients)) item.removedIngredients = []
      if (item.removedIngredients.includes(ingredient)) {
        item.removedIngredients = item.removedIngredients.filter(
          (name) => name !== ingredient,
        )
      } else {
        item.removedIngredients.push(ingredient)
      }
    },
    updateItemNote: (state, action) => {
      const { id, note } = action.payload
      const item = state.items.find((entry) => entry.id === id)
      if (item) item.note = note
    },
    clearCart: (state) => {
      state.items = []
    },
  },
  extraReducers: (builder) => {
    // Keep cart prices and availability synced when Owner updates discounts or menu.
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      const byId = new Map(
        action.payload.products.map((product) => [String(product.id), product]),
      )
      state.items = state.items.reduce((next, item) => {
        const product = byId.get(String(item.id))
        if (!product) return next
        next.push(applyProductPricing(item, product))
        return next
      }, [])
    })
  },
})

export const {
  addItem,
  increaseQuantity,
  decreaseQuantity,
  removeItem,
  toggleIngredient,
  updateItemNote,
  clearCart,
} = cartSlice.actions

export default cartSlice.reducer

export const selectCartItems = (state) => state.cart.items
export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0)
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((total, item) => total + item.price * item.quantity, 0)
