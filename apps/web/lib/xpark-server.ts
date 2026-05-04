/** URL ASP.NET API (только серверные route handlers / middleware). */
export const getXparkApiBaseUrl = () =>
  process.env.XPARK_API_URL?.replace(/\/$/, "") ?? "http://localhost:5052"

export const xparkAccessCookie = "xpark_access_token"
