"use client"

/**
 * Минимальные зависимости: при сбое цепочки импортов UI Next не сможет отрисовать границу ошибки.
 */
const RouteError = ({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) => {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-6">
      <div className="space-y-4 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted">
          <span className="text-lg font-semibold text-foreground">!</span>
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          Что-то пошло не так
        </h2>
        {process.env.NODE_ENV === "development" && error?.message ? (
          <p className="mx-auto max-w-md text-left font-mono text-xs text-muted-foreground">
            {error.message}
          </p>
        ) : null}
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          Произошла ошибка при загрузке страницы
        </p>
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

export default RouteError
