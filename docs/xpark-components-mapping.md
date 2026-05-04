# XPARK: карта компонентов из `docs/components.md`

Документ фиксирует **состав UI-набора** из `docs/components.md` и то, **как каждый блок использовать** в продукте по ТЗ `xpark-promt.md` (лендинг, авторизация, дашboard, карта, QR, баллы, оплата). Дополнения (**Ark UI Radio Group**, **modern payment form** и т.д.) описаны в том же файле ниже (§7–§8).

---

## 1. Что такое `docs/components.md`

Это **набор инструкций для интеграции в shadcn-проект** (React, TypeScript, Tailwind): «скопируй в `components/ui` / `components/blocks`». Дополнительные вставки (например, Ark UI Radio Group — §7, форма оплаты Ruixen — §8) описаны **в этом файле**. Внутри самого `components.md` встречаются **повторяющиеся фрагменты** одних и тех же зависимостей (например, `hero-section` + `TextEffect` + `AnimatedGroup`). При сборке репозитория **достаточно одной копии** каждого файла зависимостей.

**Рекомендуемый стек из ТЗ XPARK:** Next.js (или Vite + React), shadcn/ui, Tailwind, клиент SignalR для realtime, отдельный слой для карты и QR.

---

## 2. Инвентарь компонентов

| Компонент / файл | Назначение | Основные зависимости |
|------------------|------------|----------------------|
| **`hero-section-1`** (`HeroSection`, `HeroHeader`) | Лендинг: фиксированный хедер, hero, CTA, «скрин продукта», полоса логотипов | `Button`, `AnimatedGroup`, `lucide-react`, Next.js `Link` |
| **`ibelick/text-effect`** (`TextEffect`) | Анимация текста по словам/строкам/буквам | `framer-motion` |
| **`ibelick/animated-group`** (`AnimatedGroup`) | Появление группы элементов с задержкой (stagger) | `framer-motion` |
| **`shadcn/button`** | Кнопки (варианты, размеры) | `@radix-ui/react-slot`, `class-variance-authority` |
| **`expandable-card`** | Карточка → полноэкранное раскрытие с детальным контентом | `framer-motion` |
| **`password-input-2`** | Пароль, показ/скрытие, индикатор силы, чеклист требований | `lucide-react` |
| **`phone-input`** | Международный телефон, маски, страны | Кастомный **`select`**, **`input`**, `lucide-react`, Radix Select |
| **`preetsuthar17/select`** (и связанный **`input`**) | Триггеры/поля под phone-input; в инструкции — расширение Tailwind/CSS vars | `motion`, CVA, Radix |
| **`magic-text`** | Текст с поэтапным проявлением при скролле | `motion` (`motion/react`) |
| **`video-player`** | Обёртка над `<video>` с прогрессом, громкостью, скоростью | `framer-motion`, `Button` |
| **`radio-group.tsx`** (Ark UI) | Одиночный выбор из списка; демо — «карточки» платёжных методов (Mastercard/Visa) | `@ark-ui/react`, Tailwind |
| **`modern-payment-form.tsx`** (`RuixenPaymentCard`) | Карточка checkout: PayPal / Apple Pay / Google Pay + поля «карта» (имя, номер, срок, CVV) | `Card`, `Button`, `Input`, `Label`, `next/link`, **`react-icons`** |

---

## 3. Привязка к сценариям XPARK (`xpark-promt.md`)

### 3.1 Главная страница `/`

| Блок ТЗ | Предлагаемые компоненты | Заметки |
|---------|-------------------------|---------|
| Hero + CTA «Забронировать» / «Начать» | **`HeroSection`** | Заменить копирайт на XPARK; CTA вести в `/app/dashboard` или `/app/find`; пункты меню — якоря (#how-it-works, #faq) |
| «Как работает», подзаголовки | **`TextEffect`** или **`AnimatedGroup`** | Короткие анимации; для `prefers-reduced-motion` — статичный текст |
| FAQ | **`ExpandableCard`** (несколько карточек) или список карточек | Заголовок = вопрос, `children` = ответ |
| Преимущества (realtime, QR, баллы, карта) | **`ExpandableCard`** или сетка карточек на базе **`Button`** + типографика | Иллюстрации — свои ассеты парковки |
| Опционально: видео «как пользоваться» | **`VideoPlayer`** | Не входит в обязательный MVP по ТЗ |

Полоса «логотипов клиентов» из hero — **заменить** на партнёров/города или убрать, если не релевантно.

### 3.2 Вход `/auth/login`

В `components.md` **нет готовой страницы логина**. Использовать **`Button`** + **`Input`** (из того же shadcn-набора; в файле есть расширенный input с иконками и паролем). Собрать форму email/password, ссылки «Регистрация», «Забыли пароль».

### 3.3 Регистрация `/auth/register`

| Элемент | Компонент |
|---------|-----------|
| Надёжный пароль, UX-подсказки | **`PasswordInput`** (`password-input-2`) |
| Остальные поля | **`Input`**, **`Button`**, чекбокс согласия (shadcn Checkbox при необходимости) |

**Интеграция:** в MVP по ТЗ регистрация — имя, email, password. Компонент пароля сейчас с **внутренним state**; для продакшена лучше пробросить `value` / `onChange` и связать с RHF/Zod или серверными ошибками.

### 3.4 Панель управления `/app/dashboard`

ТЗ: realtime места, бронь, новый QR при каждой брони, оплата деньгами/баллами, история, платёжные методы.

| Область | Что из `components.md` | Что вне файла |
|---------|-------------------------|---------------|
| Навигация по вкладкам | **`Button`**, табы shadcn (Tabs) — при необходимости добавить отдельно | — |
| Карточка «Моя бронь» с раскрытием деталей/QR | **`ExpandableCard`** | Генерация QR по payload с API; TTL и one-time — на **C#** |
| Формы оплаты, выбор карты / баллы | **`Input`**, **`Select`**, **`Button`**, **`RadioGroup`** (Ark UI, §7), визуальный макет **`RuixenPaymentCard`** (§8) | Интеграция с `/api/payments/*`; радио — для «оплата картой / списать баллы» и выбора **карты по умолчанию**. **Важно:** полный номер карты и CVV в проде **не** отправлять на свой C# API — только токены провайдера (см. §8 и `xpark-promt.md`) |
| Сетка мест / статусы | Не покрыто | Отдельный компонент + **SignalR** |
| История, ledger баллов | Списки + карточки | Таблица shadcn / простой список |

**Осторожно:** не вешать тяжёлую анимацию на каждое событие SignalR — обновления могут быть частыми.

### 3.5 «Найти парковку» `/app/find`

| Элемент | Компонент |
|---------|-----------|
| Карта с метками | **Не входит в `components.md`** — отдельно Mapbox / Google Maps / Leaflet |
| Карточка парковки (фото, адрес, цена, свободные места) | **`ExpandableCard`** или компактная карточка + **`Button`** «Забронировать» |
| Фильтры | **`Select`**, **`Input`** |

### 3.6 Профиль и телефон

В ТЗ MVP — **email + password**. Компонент **`PhoneInput`** для XPARK **опционален** (позже: уведомления, поддержка). Подключать вместе с кастомным **`select`** и стилями; объём зависимостей большой.

---

## 4. Зависимости и единообразие анимаций

В одном документе фигурируют:

- **`framer-motion`** (TextEffect, AnimatedGroup, ExpandableCard, VideoPlayer)
- **`motion`** / **`motion/react`** (MagicText, часть select/input инструкций)

**Рекомендация:** выбрать **одну** библиотеку анимаций на проект, чтобы не раздувать бандл и не плодить два API.

Пакеты, которые фигурируют в инструкциях: `lucide-react`, `@radix-ui/react-slot`, `@radix-ui/react-select`, `class-variance-authority`, при необходимости `tw-animate-css` (если следовать расширению CSS из файла). Для радио-группы (§7) добавляется **`@ark-ui/react`** — это отдельный UI-кит рядом с Radix/shadcn; при желании можно заменить на **`RadioGroup`** из shadcn (Radix), чтобы не плодить два стека.

Для формы оплаты (§8) в инструкции фигурируют **`react-icons`** и варианты **`Button`/`Input`** из **originui** — если в проекте уже стоят shadcn **`button`**, **`input`**, **`card`**, **`label`**, **не дублируйте** примитивы; достаточно одной согласованной пары (стили могут слегка отличаться).

---

## 5. Токсичные / битые места при копировании из `components.md`

Перед коммитом стоит проверить вручную:

1. **`TextEffect`** — в paste иногда **обрывается** строка `children.split('...')` переносом строки; TypeScript не соберётся без исправления.
2. **Демо `MagicText`** — в примере встречаются **опечатки в JSX** (лишние пробелы в закрывающих тегах); не копировать слепо.
3. **Дубли hero + зависимости** в конце файла — не дублировать в репозитории.

---

## 6. Структура папок (предложение)

В репозитории развёрнута база: **`apps/web`** (Next.js) и **`services/api/Xpark.Api`** (C#). UI-компоненты — внутри веб-приложения:

```
apps/web/
  app/
    (marketing)/page.tsx    # /
    auth/login|register/   # /auth/*
    app/dashboard|find/     # /app/*
  components/
    blocks/
      hero-section-1.tsx   # лендинг
    ui/
      button.tsx
      animated-group.tsx
      text-effect.tsx
      expandable-card.tsx
      password-input.tsx
      input.tsx
      select.tsx
      magic-text.tsx        # опционально
      video-player.tsx      # опционально
      phone-input.tsx       # опционально, после MVP
      radio-group.tsx       # Ark UI (§7)
      modern-payment-form.tsx # §8; прод — токены провайдера
  lib/                      # utils, api-client, signalr
  hooks/
  types/
```

Страницы импортируют блоки и **подключают данные** с `services/api` (REST + SignalR). Подробнее — корневой `README.md`.

---

## 7. Дополнение: Radio Group — Ark UI (`radio-group.tsx`)

**Где использовать в XPARK:** экран бронирования и раздел **«Платежи»** — выбор способа оплаты (`money` | `points` по API ТЗ), выбор **активной карты** при нескольких методах (`PaymentMethod`), отображение `last4` / бренда. Демо **`Cards`** хорошо ложится на список привязанных карт; базовый **`Basic`** — простые опции (например, тип тарифа или длительность брони).

**Заметки по стеку:** проект должен оставаться **TypeScript + Tailwind**; shadcn обычно кладёт примитивы в `components/ui`. Путь **`/components/ui`** важен для единых алиасов (`@/components/ui/...`) и чтобы страницы не смешивали низкоуровневые обёртки с бизнес-компонентами.

**Альтернатива:** Radix **`RadioGroup`** через shadcn — один источник примитивов, без второй библиотеки.

Ниже — исходная интеграционная инструкция и код (как в каталоге компонентов).

You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:

```tsx
radio-group.tsx
"use client";

import { RadioGroup } from "@ark-ui/react/radio-group";

export default function Basic() {
  const options = ["Pizza", "Burger", "Sushi"];

  return (
    <RadioGroup.Root className="flex flex-col space-y-2">
      <RadioGroup.Indicator />
      {options.map((option) => (
        <RadioGroup.Item
          key={option}
          value={option}
          className="flex items-center gap-2 cursor-pointer"
        >
          <RadioGroup.ItemControl className="group size-4 bg-white border-2 border-gray-300 rounded-full data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500 data-hover:border-gray-400 dark:bg-gray-900 dark:border-gray-600 dark:data-[state=checked]:bg-blue-500 dark:data-[state=checked]:border-blue-500 dark:data-hover:border-gray-400 data-focus:ring-2 data-focus:ring-blue-500/50 transition-all duration-200 flex items-center justify-center text-white">
            <svg
              width="6"
              height="6"
              viewBox="0 0 6 6"
              fill="currentcolor"
              xmlns="http://www.w3.org/2000/svg"
              className="opacity-0 group-data-[state=checked]:opacity-100 transition-opacity"
            >
              <circle cx="3" cy="3" r="3"></circle>
            </svg>
          </RadioGroup.ItemControl>
          <RadioGroup.ItemText className="text-sm font-medium">
            {option}
          </RadioGroup.ItemText>
          <RadioGroup.ItemHiddenInput />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}


demo.tsx
"use client";

import { RadioGroup } from "@ark-ui/react/radio-group";

export default function Cards() {
  const options = [
    {
      value: "mastercard",
      label: "Mastercard",
      sublabel: "••••4242",
      description: "You can use this card with a label and a description.",
      icon: (
        <div className="w-8 h-6 bg-linear-to-r from-red-500 to-orange-500 rounded-sm flex items-center justify-center">
          <div className="w-3 h-3 bg-red-600 rounded-full opacity-80"></div>
          <div className="w-3 h-3 bg-orange-400 rounded-full -ml-1.5 opacity-80"></div>
        </div>
      ),
    },
    {
      value: "visa",
      label: "Visa",
      sublabel: "••••8888",
      description: "You can use this card with a label and a description.",
      icon: (
        <div className="w-8 h-6 bg-blue-600 rounded-sm flex items-center justify-center text-white text-xs font-bold">
          VISA
        </div>
      ),
    },
  ];

  return (
    <RadioGroup.Root className="flex flex-col space-y-3" defaultValue="visa">
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="flex items-start gap-3 p-4 bg-white border-2 border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 hover:bg-gray-50 data-[state=checked]:border-blue-500 data-[state=checked]:bg-blue-50 dark:bg-gray-800 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-700 dark:data-[state=checked]:border-blue-500 dark:data-[state=checked]:bg-blue-950/50 transition-all duration-200"
        >
          {option.icon}

          <div className="flex-1">
            <RadioGroup.ItemText className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {option.label}{" "}
              <span className="text-gray-500 dark:text-gray-400 font-normal">
                ({option.sublabel})
              </span>
            </RadioGroup.ItemText>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              {option.description}
            </p>
          </div>

          <RadioGroup.ItemControl className="group size-4 bg-white border-2 border-gray-300 rounded-full data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500 data-hover:border-gray-400 dark:bg-gray-900 dark:border-gray-600 dark:data-[state=checked]:bg-blue-500 dark:data-[state=checked]:border-blue-500 dark:data-hover:border-gray-400 data-focus:ring-2 data-focus:ring-blue-500/50 transition-all duration-200 flex items-center justify-center text-white mt-0.5">
            <svg
              width="6"
              height="6"
              viewBox="0 0 6 6"
              fill="currentcolor"
              xmlns="http://www.w3.org/2000/svg"
              className="opacity-0 group-data-[state=checked]:opacity-100 transition-opacity"
            >
              <circle cx="3" cy="3" r="3"></circle>
            </svg>
          </RadioGroup.ItemControl>

          <RadioGroup.ItemHiddenInput />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
```

Install NPM dependencies:

```bash
@ark-ui/react
```

Implementation Guidelines  
 1. Analyze the component structure and identify all required dependencies  
 2. Review the component's argumens and state  
 3. Identify any required context providers or hooks and install them  
 4. Questions to Ask  
 - What data/props will be passed to this component?  
 - Are there any specific state management requirements?  
 - Are there any required assets (images, icons, etc.)?  
 - What is the expected responsive behavior?  
 - What is the best place to use this component in the app?  

Steps to integrate  
 0. Copy paste all the code above in the correct directories  
 1. Install external dependencies  
 2. Fill image assets with Unsplash stock images you know exist  
 3. Use lucide-react icons for svgs or logos if component requires them  

---

## 8. Дополнение: Modern Payment Form (`modern-payment-form.tsx`)

**Где использовать в XPARK:** раздел **«Платежи»** / шаг оплаты после брони — как **визуальный каркас**: кнопки экспресс-оплаты (PayPal, Apple Pay, Google Pay) и блок «или карта». Иконки из **`react-icons`**; вёрстка на **`Card`**, **`Label`**, **`Input`**, **`Button`**.

**Соответствие ТЗ XPARK (`xpark-promt.md`):** там указано хранить **токены карт**, а не PAN/CVV. Текущий компонент — **учебный/макетный**: поля номера и CVV **нельзя** в таком виде отправлять на ваш ASP.NET Core. В продакшене: **Stripe Elements** / **интенты провайдера**, **вебхуки**, редиректы PayPal; кнопку **Checkout** связать с `POST /api/payments/charge` или flow провайдера, убрать внешнюю ссылку на ruixen.com. Кнопка с **`Link`** внутри **`Button`** лучше оформляется через **`Button asChild`** + **`Link`**, либо **`onClick`** → роут/мутация.

**Дубли с §7:** для выбора «какая карта активна» удобнее **Radio Group**; эта форма — для ввода/привязки через провайдера или как empty state «добавьте способ оплаты».

Ниже — исходная интеграционная инструкция и код.

You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:

```tsx
modern-payment-form.tsx
"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FaPaypal } from "react-icons/fa";
import { FaApple } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import Link from "next/link";

export default function RuixenPaymentCard() {
    return (
        <div className="flex items-center justify-center p-4">
            <Card className="max-w-md w-full rounded-2xl shadow-lg">
                <CardContent className="p-6 space-y-6">
                    {/* Payment Options */}
                    <div className="grid grid-cols-3 gap-4">
                        <Button variant="outline" className="h-14 p-0 flex items-center justify-center">
                            <FaPaypal fontSize={24} />
                            <span className="text-md">PayPal</span>
                        </Button>
                        <Button variant="outline" className="h-14 p-0 flex items-center justify-center">
                            <FaApple fontSize={24} />
                            <span className="text-md">Pay</span>
                        </Button>
                        <Button variant="outline" className="h-14 p-0 flex items-center justify-center">
                            <FcGoogle fontSize={30} />
                            <span className="text-md">Pay</span>
                        </Button>
                    </div>

                    {/* Separator */}
                    <div className="flex items-center text-gray-500">
                        <hr className="flex-grow border-t border-gray-300" />
                        <span className="mx-2 text-xs font-medium">or pay using credit card</span>
                        <hr className="flex-grow border-t border-gray-300" />
                    </div>

                    {/* Credit Card Form */}
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="cardholder-name">Card holder full name</Label>
                            <Input id="cardholder-name" name="cardholderName" placeholder="Enter your full name" />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="card-number">Card Number</Label>
                            <Input
                                id="card-number"
                                name="cardNumber"
                                placeholder="0000 0000 0000 0000"
                                inputMode="numeric"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="expiry">Expiry Date / CVV</Label>
                            <div className="flex gap-4">
                                <Input
                                    id="expiry"
                                    name="expiryDate"
                                    placeholder="01/23"
                                />
                                <Input
                                    id="cvv"
                                    name="cvv"
                                    placeholder="CVV"
                                    inputMode="numeric"
                                    type="password"
                                />
                            </div>
                        </div>
                    </div>

                    <Button className="w-full" size="lg">
                        <Link href="https://ruixen.com?utm_source=21st.dev&utm_medium=Form_02&utm_campaign=ruixen" target="_blank">
                            Checkout
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}


demo.tsx
import RuixenPaymentCard from "@/components/ui/modern-payment-form";

export default function DemoOne() {
  return <RuixenPaymentCard />;
}
```

Copy-paste these files for dependencies:

```tsx
originui/button
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm shadow-black/5 hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm shadow-black/5 hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm shadow-black/5 hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm shadow-black/5 hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-lg px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

```
```tsx
shadcn/label
"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
)

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
))
Label.displayName = LabelPrimitive.Root.displayName

export { Label }

```
```tsx
shadcn/card
import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border bg-card text-card-foreground shadow-sm",
      className,
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className,
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }

```
```tsx
originui/input
import { cn } from "@/lib/utils";
import * as React from "react";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm shadow-black/5 transition-shadow placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
          type === "search" &&
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
          type === "file" &&
            "p-0 pr-3 italic text-muted-foreground/70 file:me-3 file:h-full file:border-0 file:border-r file:border-solid file:border-input file:bg-transparent file:px-3 file:text-sm file:font-medium file:not-italic file:text-foreground",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };

```

Install NPM dependencies:

```bash
next, react-icons, @radix-ui/react-slot, class-variance-authority, @radix-ui/react-label
```

Implementation Guidelines  
 1. Analyze the component structure and identify all required dependencies  
 2. Review the component's argumens and state  
 3. Identify any required context providers or hooks and install them  
 4. Questions to Ask  
 - What data/props will be passed to this component?  
 - Are there any specific state management requirements?  
 - Are there any required assets (images, icons, etc.)?  
 - What is the expected responsive behavior?  
 - What is the best place to use this component in the app?  

Steps to integrate  
 0. Copy paste all the code above in the correct directories  
 1. Install external dependencies  
 2. Fill image assets with Unsplash stock images you know exist  
 3. Use lucide-react icons for svgs or logos if component requires them  

---

## 9. Краткий вывод

- **`docs/components.md`** (корневой каталог компонентов) хорошо закрывает **визуальный язык «SF startup»** для **лендинга** и **части форм** (пароль, базовые shadcn-элементы).
- **Ядро продукта XPARK** (карта, realtime-места, QR с серверной валидацией, баллы, мульти-карты) реализуется **отдельными экранами и бэкендом**; переиспользуются **`Button`**, **`Input`**, **`Select`**, **`ExpandableCard`**, маркетинговые hero/FAQ, при необходимости **Ark UI `RadioGroup`** (§7) для выбора карты и типа оплаты, макет **`RuixenPaymentCard`** (§8) для экрана оплаты — с **заменой** сырого ввода карты на токенизацию провайдера.

При обновлении ТЗ или дизайн-системы этот документ можно дополнять ссылками на конкретные маршруты и имена компонентов в репозитории.
