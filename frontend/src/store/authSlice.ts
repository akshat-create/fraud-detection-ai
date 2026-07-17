import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface User {
  user_id: string
  email: string
  full_name: string
  role: string
}

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
}

const getInitialAuth = (): AuthState => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fraud-sentinel-token')
    const userStr = localStorage.getItem('fraud-sentinel-user')
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        return { token, user, isAuthenticated: true }
      } catch (e) {
        return { token: null, user: null, isAuthenticated: false }
      }
    }
  }
  return { token: null, user: null, isAuthenticated: false }
}

const initialState: AuthState = getInitialAuth()

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<{ token: string; user: User }>) => {
      state.token = action.payload.token
      state.user = action.payload.user
      state.isAuthenticated = true
      localStorage.setItem('fraud-sentinel-token', action.payload.token)
      localStorage.setItem('fraud-sentinel-user', JSON.stringify(action.payload.user))
    },
    logout: (state) => {
      state.token = null
      state.user = null
      state.isAuthenticated = false
      localStorage.removeItem('fraud-sentinel-token')
      localStorage.removeItem('fraud-sentinel-user')
    },
  },
})

export const { setAuth, logout } = authSlice.actions
export default authSlice.reducer
