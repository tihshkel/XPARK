import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { xparkAccessCookie } from "@/lib/xpark-server"

export const dynamic = "force-dynamic"

export const POST = async () => {
  const cookieStore = await cookies()
  cookieStore.delete(xparkAccessCookie)
  return NextResponse.json({ ok: true })
}
