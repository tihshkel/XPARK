"use client"

import Link from "next/link"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { cn } from "@/lib/utils"

export type FaqEntry = {
  id: string
  question: string
  answer: string
}

type FaqsComponentProps = {
  id?: string
  className?: string
  items?: FaqEntry[]
  supportHref?: string
  supportLabel?: string
}

const defaultFaqItems: FaqEntry[] = [
  {
    id: "item-1",
    question: "Как работает бронирование?",
    answer:
      "Выберите парковку и свободное место, оплатите бронь. Она действует 10 минут — приезжайте и отсканируйте QR у въезда.",
  },
  {
    id: "item-2",
    question: "Что если не успею приехать?",
    answer:
      "По истечении времени бронь снимается, место снова доступно другим. Возврат средств и баллов — по правилам отмены, указанным при оплате.",
  },
  {
    id: "item-3",
    question: "QR-код одноразовый?",
    answer:
      "Да. Для каждой брони создаётся новый QR с ограниченным сроком действия. Использовать его можно только один раз при въезде.",
  },
  {
    id: "item-4",
    question: "Можно платить баллами лояльности?",
    answer:
      "Да. За аренду начисляется 5% баллами; ими можно полностью или частично оплатить следующие бронирования.",
  },
  {
    id: "item-5",
    question: "Данные банковских карт в безопасности?",
    answer:
      "Полные реквизиты карт не хранятся на наших серверах. Оплата проходит через токены сертифицированного платёжного провайдера.",
  },
  {
    id: "item-6",
    question: "Сколько карт можно привязать к аккаунту?",
    answer:
      "Неограниченно. Назначьте карту по умолчанию — остальные останутся доступны при каждой оплате.",
  },
]

const SupportLink = ({
  href,
  label,
  className,
}: {
  href: string
  label: string
  className?: string
}) => (
  <p className={cn("text-muted-foreground mt-6 text-sm leading-relaxed", className)}>
    Не нашли ответ? Напишите в{" "}
    <Link
      href={href}
      className="font-medium text-primary underline-offset-4 hover:underline"
    >
      {label}
    </Link>
    .
  </p>
)

const FaqsComponent = ({
  id = "faq",
  className,
  items = defaultFaqItems,
  supportHref = "mailto:support@xpark.app",
  supportLabel = "поддержку",
}: FaqsComponentProps) => {
  return (
    <section
      id={id}
      className={cn("bg-muted/30 py-16 md:py-24", className)}
    >
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <div className="grid gap-10 md:grid-cols-5 md:gap-12">
          <div className="md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              FAQ
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Частые вопросы
            </h2>
            <p className="mt-4 text-balance text-lg text-muted-foreground">
              Краткие ответы о бронировании, оплате, QR и баллах лояльности.
            </p>
            <SupportLink
              href={supportHref}
              label={supportLabel}
              className="mt-6 hidden md:block"
            />
          </div>

          <div className="md:col-span-3">
            <Accordion type="single" collapsible className="w-full">
              {items.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger className="cursor-pointer text-base hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-base leading-relaxed text-muted-foreground">
                      {item.answer}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <SupportLink
            href={supportHref}
            label={supportLabel}
            className="md:hidden"
          />
        </div>
      </div>
    </section>
  )
}

export default FaqsComponent
