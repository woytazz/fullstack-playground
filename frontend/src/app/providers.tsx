import { useState, type ReactNode } from 'react'
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ZodError } from 'zod'
import { ApiError } from '@/api/errors'
import { Snackbar } from '@/components/common/snackbar'
import i18n from '@/i18n'
import { useSnackbarStore } from '@/stores/snackbar'

function handleError(error: Error) {
  const { show } = useSnackbarStore.getState()

  if (error instanceof ApiError) {
    show(error.problem?.detail ?? error.problem?.title ?? i18n.t('errors.unknown'), 'error')
    return
  }

  if (error instanceof ZodError) {
    show(i18n.t('errors.invalidResponse'), 'error')
    return
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: handleError }),
        mutationCache: new MutationCache({ onError: handleError }),
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) =>
              failureCount < 1 &&
              !(
                error instanceof ApiError &&
                error.status !== null &&
                error.status >= 400 &&
                error.status < 500
              ),
          },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Snackbar />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
