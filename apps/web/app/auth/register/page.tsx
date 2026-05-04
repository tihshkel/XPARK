"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PasswordInput } from "@/components/ui/password-input"
import { parseXparkAuthError } from "@/lib/auth-errors"

const RegisterPage = () => {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [agreed, setAgreed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(parseXparkAuthError(data, "Не удалось зарегистрироваться"))
        return
      }
      router.push("/app/dashboard")
      router.refresh()
    } catch {
      setError("Сеть недоступна. Проверьте API и XPARK_API_URL.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Создать аккаунт
        </h1>
        <p className="text-sm text-muted-foreground">
          Зарегистрируйтесь для быстрого бронирования
        </p>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Имя</Label>
          <Input
            id="name"
            type="text"
            placeholder="Иван Иванов"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="space-y-2">
          <Label>Пароль</Label>
          <PasswordInput value={password} onChange={setPassword} />
        </div>

        <label className="flex items-start gap-3 cursor-pointer group pt-1">
          <div className="relative mt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="peer sr-only"
              required
            />
            <div className="size-4 rounded border border-input bg-background peer-checked:border-foreground peer-checked:bg-foreground transition-all duration-200 flex items-center justify-center">
              {agreed && (
                <svg className="size-2.5 text-background" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <span className="text-xs text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors">
            Принимаю{" "}
            <Link href="#" className="underline underline-offset-4 hover:text-foreground">
              условия
            </Link>{" "}
            и{" "}
            <Link href="#" className="underline underline-offset-4 hover:text-foreground">
              политику конфиденциальности
            </Link>
          </span>
        </label>

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || !agreed}
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Создание...
            </>
          ) : (
            <>
              Создать аккаунт
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Уже есть аккаунт?{" "}
        <Link
          href="/auth/login"
          className="text-foreground font-medium hover:underline underline-offset-4"
        >
          Войти
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
