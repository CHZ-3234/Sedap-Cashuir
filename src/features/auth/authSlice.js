import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { clearToken, setToken } from '@/api/token'

const initialState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
}

function mapLoginError() {
  return "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."
}

// json-server has no auth: look the worker up by email + password.
// Demo only — the password travels in the query string and is stored in plain text.
export const loginCashier = createAsyncThunk(
  'auth/loginCashier',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/workers', {
        params: { email: email.trim().toLowerCase(), password },
      })

      const found = Array.isArray(data) ? data[0] : null

      if (!found) {
        return rejectWithValue("Email yoki parol noto'g'ri")
      }

      if (found.role !== 'cashier') {
        return rejectWithValue(
          "Bu panel faqat kassirlar uchun. Iltimos, o'z panelingizdan foydalaning.",
        )
      }

      if (found.status !== 'active') {
        return rejectWithValue(
          'Hisobingiz faol emas. Administratorga murojaat qiling.',
        )
      }

      let branch = null
      if (found.branchId) {
        try {
          const response = await api.get(`/branches/${found.branchId}`)
          branch = response.data
        } catch {
          branch = null
        }
      }

      // Never keep the password in Redux / localStorage.
      const { password: _password, ...worker } = found
      const token = `demo-token-${worker.id}-${Date.now()}`
      setToken(token)

      return {
        user: { ...worker, branch },
        token,
      }
    } catch {
      return rejectWithValue(mapLoginError())
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: () => {
      clearToken()
      return initialState
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginCashier.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginCashier.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginCashier.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Kirishda xatolik yuz berdi'
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer

export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => Boolean(state.auth.user)
