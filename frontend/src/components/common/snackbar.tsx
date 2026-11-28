import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnackbarStore, type SnackbarSeverity } from '@/stores/snackbar'

const AUTO_HIDE_MS = 5000

const colors: Record<SnackbarSeverity, string> = {
  error: 'bg-red-600 text-white',
  success: 'bg-emerald-600 text-white',
  info: 'bg-slate-800 text-white',
}

export function Snackbar() {
  const { t } = useTranslation()
  const id = useSnackbarStore((s) => s.id)
  const message = useSnackbarStore((s) => s.message)
  const severity = useSnackbarStore((s) => s.severity)
  const hide = useSnackbarStore((s) => s.hide)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(hide, AUTO_HIDE_MS)
    return () => clearTimeout(timer)
  }, [id, message, hide])

  if (!message) return null

  return (
    <div
      role="alert"
      className={`fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-lg px-4 py-3 shadow-lg ${colors[severity]}`}
    >
      <span>{message}</span>
      <button type="button" onClick={hide} className="font-semibold hover:underline">
        {t('common.close')}
      </button>
    </div>
  )
}
