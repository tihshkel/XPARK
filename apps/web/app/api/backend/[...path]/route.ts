import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getXparkApiBaseUrl, xparkAccessCookie } from "@/lib/xpark-server"

export const dynamic = "force-dynamic"

const upstreamPathFromSegments = (segments: string[]): string | null => {
  if (segments.length === 0) return null
  const [head, ...rest] = segments
  if (head === "parking-lots") {
    if (rest.length === 0) return "/api/parking-lots"
    if (rest.length === 1 && /^\d+$/.test(rest[0]!)) return `/api/parking-lots/${rest[0]}`
    if (rest.length === 2 && rest[1] === "spots" && /^\d+$/.test(rest[0]!))
      return `/api/parking-lots/${rest[0]}/spots`
    return null
  }
  if (head === "bookings") {
    if (rest.length === 0) return "/api/bookings"
    if (rest.length === 1 && rest[0] === "active") return "/api/bookings/active"
    if (rest.length === 1 && rest[0] === "cancel") return "/api/bookings/cancel"
    return null
  }
  if (head === "auth" && rest.length === 1 && rest[0] === "me") return "/api/Auth/me"
  return null
}

const forward = async (request: Request, segments: string[]) => {
  const path = upstreamPathFromSegments(segments)
  if (!path) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const token = (await cookies()).get(xparkAccessCookie)?.value
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const base = getXparkApiBaseUrl()
  const url = `${base}${path}`
  const method = request.method
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  }

  let body: string | undefined
  if (method !== "GET" && method !== "HEAD") {
    const text = await request.text()
    if (text) {
      headers["Content-Type"] = "application/json"
      body = text
    }
  }

  const upstream = await fetch(url, { method, headers, body })
  const outText = await upstream.text()
  return new NextResponse(outText, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
    },
  })
}

type RouteCtx = { params: Promise<{ path: string[] }> }

export const GET = async (request: Request, ctx: RouteCtx) => {
  const { path } = await ctx.params
  return forward(request, path ?? [])
}

export const POST = async (request: Request, ctx: RouteCtx) => {
  const { path } = await ctx.params
  return forward(request, path ?? [])
}
