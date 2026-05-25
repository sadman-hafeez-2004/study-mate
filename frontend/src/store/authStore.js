import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI, setAuthToken, clearAuthToken, setupInterceptors } from '../utils/api.js'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:         null,
      token:        null,
      refreshToken: null,
      isLoading:    false,
      error:        null,

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const data = await authAPI.login({ email, password })
          setAuthToken(data.token)
          set({ user: data.user, token: data.token, refreshToken: data.refreshToken, isLoading: false })
          return true
        } catch (err) {
          set({ error: err.message, isLoading: false })
          return false
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null })
        try {
          const data = await authAPI.register({ name, email, password })
          setAuthToken(data.token)
          set({ user: data.user, token: data.token, refreshToken: data.refreshToken, isLoading: false })
          return true
        } catch (err) {
          set({ error: err.message, isLoading: false })
          return false
        }
      },

      logout: async () => {
        try { await authAPI.logout() } catch {}
        clearAuthToken()
        set({ user: null, token: null, refreshToken: null })
      },

      updateUser: (user) => set({ user }),
      clearError: ()     => set({ error: null }),

      hydrate: () => {
        const { token } = get()
        if (token) setAuthToken(token)
      },

      initAuth: async () => {
        const { token, logout } = get()
        if (token) {
          setAuthToken(token)
          try {
            const data = await authAPI.me()
            set({ user: data.user })
          } catch (err) {
            // Error handling is managed by interceptor
          }
        }
      },
    }),
    {
      name: 'studymate-auth',
      partialize: (s) => ({ user: s.user, token: s.token, refreshToken: s.refreshToken }),
    }
  )
)

setupInterceptors(
  () => useAuthStore.getState().refreshToken,
  () => {
    useAuthStore.getState().logout()
  },
  (newToken, newRefreshToken) => {
    useAuthStore.setState({ token: newToken, refreshToken: newRefreshToken })
  }
)
