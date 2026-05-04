import Link from "next/link"

/**
 * Без @/components: страница 404 должна собираться даже при проблемах в UI-kit.
 */
const NotFound = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="space-y-4 text-center">
        <p className="text-6xl font-semibold tracking-tighter text-foreground">
          404
        </p>
        <h2 className="text-lg font-semibold text-foreground">
          Страница не найдена
        </h2>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          Запрашиваемая страница не существует или была перемещена
        </p>
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
        >
          На главную
        </Link>
      </div>
    </div>
  )
}

export default NotFound
