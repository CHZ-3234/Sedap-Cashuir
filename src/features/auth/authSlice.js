import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { clearToken, setToken } from '@/api/token'
import { recordArrival } from '@/features/attendance/attendanceApi'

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

      // Face-enrolled accounts must log in with the face, so nobody can
      // sign in for a colleague with a shared password.
      if (Array.isArray(found.faceDescriptor)) {
        return rejectWithValue(
          "Bu hisob yuz orqali kiradi. «Yuz orqali» bo'limidan foydalaning.",
        )
      }

      return await startSession(found)
    } catch {
      return rejectWithValue(mapLoginError())
    }
  },
)

// Cashiers who have a face registered (descriptor included) — matched in the browser.
export async function fetchFaceCandidates() {
  const { data } = await api.get('/workers', {
    params: { role: 'cashier', status: 'active' },
  })
  return (Array.isArray(data) ? data : []).filter((worker) =>
    Array.isArray(worker.faceDescriptor),
  )
}

// The camera already matched `worker`; re-read them so a blocked or deleted
// account cannot get in, then log them in and record today's arrival.
export const loginWithFace = createAsyncThunk(
  'auth/loginWithFace',
  async (workerId, { rejectWithValue }) => {
    try {
      const { data: found } = await api.get(`/workers/${workerId}`)

      if (found.role !== 'cashier' || found.status !== 'active') {
        return rejectWithValue(
          'Hisobingiz faol emas. Administratorga murojaat qiling.',
        )
      }

      const session = await startSession(found)
      let attendanceSaved = true
      try {
        await recordArrival(found)
      } catch {
        attendanceSaved = false
      }
      return { ...session, attendanceSaved }
    } catch {
      return rejectWithValue(mapLoginError())
    }
  },
)

async function startSession(found) {
  let branch = null
  if (found.branchId) {
    try {
      const response = await api.get(`/branches/${found.branchId}`)
      branch = response.data
    } catch {
      branch = null
    }
  }

  // Never keep the password or the face numbers in Redux / localStorage.
  const { password: _password, faceDescriptor: _face, ...worker } = found
  const token = `demo-token-${worker.id}-${Date.now()}`
  setToken(token)

  return {
    user: { ...worker, branch },
    token,
  }
}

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
      .addCase(loginWithFace.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginWithFace.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginWithFace.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Kirishda xatolik yuz berdi'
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
