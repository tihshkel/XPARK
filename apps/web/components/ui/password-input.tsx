"use client"

import React, { useState, useMemo } from "react"
import { Check, Eye, EyeOff, X } from "lucide-react"
import { cn } from "@/lib/utils"

const PASSWORD_REQUIREMENTS = [
  { regex: /.{8,}/, text: "Минимум 8 символов" },
  { regex: /[0-9]/, text: "Минимум 1 цифра" },
  { regex: /[a-z]/, text: "Минимум 1 строчная буква" },
  { regex: /[A-Z]/, text: "Минимум 1 заглавная буква" },
  { regex: /[!-/:-@[-`{-~]/, text: "Минимум 1 спецсимвол" },
] as const

type StrengthScore = 0 | 1 | 2 | 3 | 4 | 5

const STRENGTH_TEXTS: Record<Exclude<StrengthScore, 5>, string> = {
  0: "Введите пароль",
  1: "Слабый",
  2: "Средний",
  3: "Хороший",
  4: "Надёжный",
}

type PasswordInputProps = {
  value: string
  onChange: (value: string) => void
  className?: string
}

export const PasswordInput = ({ value, onChange, className }: PasswordInputProps) => {
  const [isVisible, setIsVisible] = useState(false)

  const strength = useMemo(() => {
    const requirements = PASSWORD_REQUIREMENTS.map((req) => ({
      met: req.regex.test(value),
      text: req.text,
    }))
    return {
      score: requirements.filter((req) => req.met).length as StrengthScore,
      requirements,
    }
  }, [value])

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative">
        <input
          type={isVisible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Пароль"
          aria-invalid={strength.score < 4}
          aria-describedby="password-strength"
          className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring pr-10"
        />
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? "Скрыть пароль" : "Показать пароль"}
          tabIndex={0}
          className="absolute inset-y-0 right-0 flex items-center justify-center w-10 text-muted-foreground/50 hover:text-foreground transition-colors"
        >
          {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              strength.score > i ? "bg-foreground" : "bg-border",
            )}
          />
        ))}
      </div>

      <p
        id="password-strength"
        className="text-xs text-muted-foreground flex justify-between"
      >
        <span>Требования:</span>
        <span className="font-medium">
          {STRENGTH_TEXTS[Math.min(strength.score, 4) as keyof typeof STRENGTH_TEXTS]}
        </span>
      </p>

      <ul className="space-y-1" aria-label="Требования к паролю">
        {strength.requirements.map((req, index) => (
          <li key={index} className="flex items-center gap-2">
            {req.met ? (
              <Check size={12} className="text-emerald-500 shrink-0" />
            ) : (
              <X size={12} className="text-muted-foreground/40 shrink-0" />
            )}
            <span
              className={cn(
                "text-xs",
                req.met ? "text-emerald-600" : "text-muted-foreground",
              )}
            >
              {req.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
