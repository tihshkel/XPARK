"use client"

/**
 * Граница ошибки для маршрутов под /app/*.
 * Дублирует корневой error.tsx без общих импортов, чтобы dev-сервер надёжно подхватывал модуль.
 */
const AppSegmentError = ({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) => {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-6">
      <div className="space-y-4 text-center">
        <h2 className="text-lg font-semibold text-foreground">
          Что-то пошло не так
        </h2>
        {process.env.NODE_ENV === "development" && error?.message ? (
          <p className="mx-auto max-w-md text-left font-mono text-xs text-muted-foreground">
            {error.message}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
        >
          Попробовать снова
        </button>
      </div>
    </div>
  )
}

export default AppSegmentError
