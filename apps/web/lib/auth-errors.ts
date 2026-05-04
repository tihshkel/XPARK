/** Разбор тел ответа ASP.NET (BadRequest / ValidationProblemDetails) и BFF. */
export const parseXparkAuthError = (
  payload: unknown,
  fallback = "Не удалось выполнить запрос",
): string => {
  if (typeof payload !== "object" || payload === null) {
    return fallback
  }

  const o = payload as Record<string, unknown>
  if (typeof o.error === "string" && o.error.trim()) {
    return o.error
  }

  const errors = o.errors
  if (errors && typeof errors === "object" && errors !== null) {
    const first = Object.values(errors as Record<string, unknown>)
      .flatMap((v) => (Array.isArray(v) ? v : [v]))
      .find((x): x is string => typeof x === "string" && x.length > 0)
    if (first) return first
  }

  if (typeof o.title === "string" && o.title.trim()) {
    return o.title
  }

  if (typeof o.detail === "string" && o.detail.trim()) {
    return o.detail
  }

  return fallback
}
