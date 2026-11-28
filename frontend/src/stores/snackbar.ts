import { create } from 'zustand'

export type SnackbarSeverity = 'error' | 'success' | 'info'

type SnackbarState = {
  id: number
  message: string | null
  severity: SnackbarSeverity
  show: (message: string, severity?: SnackbarSeverity) => void
  hide: () => void
}

export const useSnackbarStore = create<SnackbarState>()((set) => ({
  id: 0,
  message: null,
  severity: 'info',
  show: (message, severity = 'info') => set((state) => ({ id: state.id + 1, message, severity })),
  hide: () => set({ message: null }),
}))
