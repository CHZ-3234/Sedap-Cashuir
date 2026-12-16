import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: [],
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const { id, name, price, image, ingredients } = action.payload
      const existing = state.items.find((item) => item.id === id)

      if (existing) {
        existing.quantity += 1
        return
      }

      state.items.push({
        id,
        name,
        price,
        image: image || '',
        ingredients: Array.isArray(ingredients) ? ingredients : [],
        removedIngredients: [],
        note: '',
        quantity: 1,
      })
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
