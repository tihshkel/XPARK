import { redirect } from "next/navigation"

/**
 * /app без дочернего сегмента → дашборд.
 * Дополняет redirects() в next.config.ts.
 */
const AppIndexPage = () => {
  redirect("/app/dashboard")
}

export default AppIndexPage
