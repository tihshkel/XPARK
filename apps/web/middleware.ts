import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"
import { xparkAccessCookie } from "@/lib/xpark-server"

const jwtIssuer = "XparkApi"
const jwtAudience = "XparkWeb"

export const middleware = async (request: NextRequest) => {
  const { pathname } = request.nextUrl
  if (!pathname.startsWith("/app")) {
    return NextResponse.next()
  }

  const token = request.cookies.get(xparkAccessCookie)?.value
  if (!token) {
    return redirectToLogin(request)
  }

  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    console.error("JWT_SECRET must be set and at least 32 characters (match API Jwt:Key)")
    return redirectToLogin(request)
  }

  try {
    const key = new TextEncoder().encode(secret)
    await jwtVerify(token, key, {
      issuer: jwtIssuer,
      audience: jwtAudience,
    })
    return NextResponse.next()
  } catch {
    const res = redirectToLogin(request)
    res.cookies.delete(xparkAccessCookie)
    return res
  }
}

const redirectToLogin = (request: NextRequest) => {
  const url = request.nextUrl.clone()
  url.pathname = "/auth/login"
  const returnPath = pathnameWithSearch(request)
  if (returnPath && returnPath !== "/auth/login") {
    url.searchParams.set("returnUrl", returnPath)
  }
  return NextResponse.redirect(url)
}

const pathnameWithSearch = (request: NextRequest) =>
  `${request.nextUrl.pathname}${request.nextUrl.search}`

export const config = {
  matcher: ["/app/:path*"],
}
