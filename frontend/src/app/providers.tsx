import { useState, type ReactNode } from 'react'
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ApiError } from '@/api/errors'
import { Snackbar } from '@/components/common/snackbar.tsx'
import i18n from '@/i18n'
import { useSnackbarStore } from '@/stores/snackbar'

function handleError(error: Error) {
  if (!(error instanceof ApiError)) return

  const message = error.problem?.detail ?? error.problem?.title ?? i18n.t('errors.unknown')
  useSnackbarStore.getState().show(message, 'error')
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
              !(error instanceof ApiError && error.status >= 400 && error.status < 500),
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
