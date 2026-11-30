import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { z } from 'zod'
import { ApiError, problemDetailSchema } from '@/api/errors'
import { useAuthStore } from '@/stores/auth'

const baseURL = import.meta.env.VITE_API_URL
const AUTH_PATH_PREFIX = '/auth/'

const refreshResponseSchema = z.object({ accessToken: z.string() })

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

export const apiClient = axios.create({ baseURL, withCredentials: true })

const refreshClient = axios.create({ baseURL, withCredentials: true })

let refreshPromise: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  refreshPromise ??= refreshClient
    .post('/auth/refresh')
    .then((response) => {
      const { accessToken } = refreshResponseSchema.parse(response.data)
      useAuthStore.getState().setAccessToken(accessToken)
      return accessToken
    })
    .catch((error: unknown) => {
      useAuthStore.getState().clear()
      throw error
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

function toApiError(error: AxiosError): ApiError {
  const parsed = problemDetailSchema.safeParse(error.response?.data)
  return new ApiError(error.response?.status ?? null, parsed.success ? parsed.data : null)
}

apiClient.interceptors.request.use(async (config) => {
  if (refreshPromise) {
    await refreshPromise.catch(() => undefined)
  }

  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error

    const config = error.config as RetriableConfig | undefined
    const isAuthRequest = config?.url?.startsWith(AUTH_PATH_PREFIX) ?? false
    const shouldRefresh =
      error.response?.status === 401 && config && !config._retry && !isAuthRequest

    if (shouldRefresh) {
      config._retry = true

      try {
        const token = await refreshAccessToken()
        config.headers.Authorization = `Bearer ${token}`
      } catch {
        throw toApiError(error)
      }

      return apiClient(config)
    }

    throw toApiError(error)
  },
)
