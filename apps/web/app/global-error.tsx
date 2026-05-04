"use client"

const GlobalError = ({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) => {
  return (
    <html lang="ru">
      <body className="flex min-h-screen items-center justify-center bg-white text-neutral-900 antialiased">
        <div className="text-center space-y-4 px-6">
          <h2 className="text-lg font-semibold">Что-то пошло не так</h2>
          <p className="text-sm text-neutral-500 max-w-sm">
            Произошла непредвиденная ошибка. Попробуйте обновить страницу.
          </p>
          <button
            onClick={() => reset()}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-neutral-900 px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Попробовать снова
          </button>
        </div>
      </body>
    </html>
  )
}

export default GlobalError
