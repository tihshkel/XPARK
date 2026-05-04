import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getXparkApiBaseUrl, xparkAccessCookie } from "@/lib/xpark-server"

export const dynamic = "force-dynamic"

export const POST = async (request: Request) => {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Некорректный JSON в запросе" }, { status: 400 })
  }

  const base = getXparkApiBaseUrl()
  let upstream: Response
  try {
    upstream = await fetch(`${base}/api/Auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  } catch {
    return NextResponse.json(
      {
        error: `API недоступен (${base}). Запустите: cd services/api/Xpark.Api && dotnet run --launch-profile http`,
      },
      { status: 502 },
    )
  }

  const payloadText = await upstream.text()
  if (!upstream.ok) {
    return new NextResponse(payloadText || JSON.stringify({ error: "Ошибка регистрации" }), {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    })
  }

  const data = JSON.parse(payloadText) as { accessToken: string; expiresInSeconds: number }
  const cookieStore = await cookies()
  cookieStore.set(xparkAccessCookie, data.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: data.expiresInSeconds,
    secure: process.env.NODE_ENV === "production",
  })

  return NextResponse.json({ ok: true })
}
