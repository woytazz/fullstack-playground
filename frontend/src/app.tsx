import { useTranslation } from 'react-i18next'

export default function App() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <h1 className="bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-center text-5xl font-extrabold tracking-tight text-transparent sm:text-7xl">
        {t('app.title')}
      </h1>
    </main>
  )
}
