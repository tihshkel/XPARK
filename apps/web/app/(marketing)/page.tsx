"use client"

import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  Search,
  CreditCard,
  QrCode,
  Car,
  Star,
  MapPin,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { AnimatedGroup } from "@/components/ui/animated-group"
import { VideoPlayer } from "@/components/ui/video-player"
import { LogoCloud as TechLogoMarquee } from "@/components/ui/logo-cloud-3"
import type { LogoCloudLogo } from "@/components/ui/logo-cloud-3"
import FaqsComponent from "@/components/ui/faqs-component"
import Features8 from "@/components/ui/features-8"
import { GlobeLive, defaultParkingGlobeMarkers } from "@/components/ui/cobe-globe-live"
import { ExpandableCard } from "@/components/ui/expandable-card"
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"

/** Логотипы с svgl.app (проверенные URL) — стек XPARK */
const techStackLogos: LogoCloudLogo[] = [
  { src: "https://svgl.app/library/nextjs_icon_dark.svg", alt: "Next.js" },
  { src: "https://svgl.app/library/react_dark.svg", alt: "React" },
  { src: "https://svgl.app/library/typescript.svg", alt: "TypeScript" },
  { src: "https://svgl.app/library/tailwindcss.svg", alt: "Tailwind CSS" },
  { src: "https://svgl.app/library/dotnet.svg", alt: ".NET" },
  { src: "https://svgl.app/library/supabase_wordmark_dark.svg", alt: "Supabase" },
  { src: "https://svgl.app/library/stripe_wordmark.svg", alt: "Stripe" },
  { src: "https://svgl.app/library/vercel_wordmark.svg", alt: "Vercel" },
  { src: "https://svgl.app/library/github_dark.svg", alt: "GitHub" },
]

const transitionVariants = {
  item: {
    hidden: { opacity: 0, filter: "blur(12px)", y: 12 },
    visible: {
      opacity: 1,
      filter: "blur(0px)",
      y: 0,
      transition: { type: "spring" as const, bounce: 0.3, duration: 1.5 },
    },
  },
}

const HomePage = () => {
  return (
    <main className="overflow-hidden">
      <HeroSection />
      <TrustedTechSection />
      <HowItWorksSection />
      <VideoSection />
      <GlobalParkingSection />
      <Features8 />
      <NewsSection />
      <CTASection />
      <FaqsComponent />
    </main>
  )
}

export default HomePage

const HeroSection = () => (
  <section className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden">
    <div className="absolute inset-0 -z-20">
      <Image
        src="/hero-bg.png"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
    </div>
    <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
    <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-background to-transparent" />

    <div className="mx-auto max-w-7xl px-6 pt-32 pb-24 md:pt-40 md:pb-32">
      <div className="text-center">
        <AnimatedGroup variants={transitionVariants}>
          <h1 className="mx-auto max-w-4xl text-balance text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Парковка без{" "}
            <span className="bg-gradient-to-r from-white via-white/60 to-white bg-clip-text text-transparent">
              стресса
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-balance text-lg leading-relaxed text-white/60">
            Находите, бронируйте и оплачивайте парковочные места в реальном времени.
            Въезжайте по одноразовому QR-коду.
          </p>
        </AnimatedGroup>

        <AnimatedGroup
          variants={{
            container: {
              visible: { transition: { staggerChildren: 0.05, delayChildren: 0.75 } },
            },
            ...transitionVariants,
          }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Button asChild size="lg" className="bg-white text-black hover:bg-white/90 shadow-lg">
            <Link href="/app/dashboard">
              Начать бронирование
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/50 bg-transparent text-white shadow-none hover:bg-white/15 hover:text-white"
          >
            <Link href="#how-it-works">
              Как это работает
            </Link>
          </Button>
        </AnimatedGroup>
      </div>
    </div>
  </section>
)

const TrustedTechSection = () => (
  <section className="relative overflow-hidden bg-background py-14 md:py-16">
    <div className="relative mx-auto max-w-3xl px-6">
      <h2 className="mb-8 text-center text-xl font-medium tracking-tight text-foreground md:text-3xl">
        <span className="text-muted-foreground">Технологии, которым мы доверяем</span>
        <br />
        <span className="font-semibold">На них строится XPARK</span>
      </h2>
      <TechLogoMarquee logos={techStackLogos} />
    </div>
  </section>
)

const parkingSteps = [
  {
    title: "Найдите",
    desc: "Откройте интерактивную карту, отфильтруйте по цене, расстоянию или типу — и выберите парковку, которая подходит именно вам.",
    icon: Search,
  },
  {
    title: "Забронируйте",
    desc: "Оплатите бронь картой или накопленными баллами лояльности. Место закрепляется за вами на 10 минут.",
    icon: CreditCard,
  },
  {
    title: "Получите QR",
    desc: "Уникальный одноразовый QR-код генерируется мгновенно. Он действует только для одного въезда и имеет ограниченный срок.",
    icon: QrCode,
  },
  {
    title: "Въезжайте",
    desc: "Поднесите QR к сканеру у въезда — шлагбаум откроется автоматически. Никаких талонов, карточек или очередей.",
    icon: Car,
  },
  {
    title: "Копите баллы",
    desc: "5% от каждой аренды возвращается баллами. Копите и оплачивайте ими следующие бронирования — частично или полностью.",
    icon: Star,
  },
]

const HowItWorksSection = () => (
  <section id="how-it-works" className="py-24 md:py-36">
    <div className="mx-auto max-w-3xl px-6">
      <div className="mb-14 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
          Процесс
        </p>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Пять шагов до парковки
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground leading-relaxed">
          От поиска до въезда — понятный путь без лишних действий
        </p>
      </div>

      <Stepper defaultValue={1} className="space-y-10">
        <StepperNav className="gap-3">
          {parkingSteps.map((step, index) => (
            <StepperItem
              key={index}
              step={index + 1}
              className="relative flex-1 items-start"
            >
              <StepperTrigger className="flex w-full flex-col items-start justify-center gap-2">
                <span className="text-3xl font-bold tabular-nums leading-none text-foreground/10 transition-colors duration-300 group-data-[state=active]/step:text-foreground/25 sm:text-4xl">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <StepperIndicator className="h-1 w-full rounded-full bg-border data-[state=active]:bg-foreground data-[state=completed]:bg-foreground" />
                <StepperTitle className="text-start text-sm font-semibold group-data-[state=inactive]/step:text-muted-foreground">
                  {step.title}
                </StepperTitle>
              </StepperTrigger>
            </StepperItem>
          ))}
        </StepperNav>

        <StepperPanel>
          {parkingSteps.map((step, index) => (
            <StepperContent
              key={index}
              value={index + 1}
              className="animate-fade-in"
            >
              <div className="flex items-start gap-6 rounded-2xl border bg-card p-6 md:p-8">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                  <step.icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
              </div>
            </StepperContent>
          ))}
        </StepperPanel>
      </Stepper>
    </div>
  </section>
)

/** Флаги стран для демо-городов на глобусе */
const demoGlobeCityFlagEmoji: Record<string, string> = {
  msq: "🇧🇾",
  waw: "🇵🇱",
  ber: "🇩🇪",
  par: "🇫🇷",
  lon: "🇬🇧",
  dxb: "🇦🇪",
  sin: "🇸🇬",
  tyo: "🇯🇵",
  syd: "🇦🇺",
  nyc: "🇺🇸",
  sfo: "🇺🇸",
  gru: "🇧🇷",
}

const GlobalParkingSection = () => (
  <section
    id="global-parking"
    className="border-y border-border/60 bg-background py-24 md:py-32"
    aria-labelledby="global-parking-heading"
  >
    <div className="mx-auto max-w-6xl px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Сеть
        </p>
        <h2
          id="global-parking-heading"
          className="text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Парковки по всему миру
        </h2>
        <p className="mt-4 text-pretty text-muted-foreground leading-relaxed">
          Точки на глобусе — демонстрация городов, где XPARK соединяет водителей и площадки.
          Вращайте сферу перетаскиванием.
        </p>
      </div>

      <div className="mx-auto mt-14 grid max-w-lg items-start gap-10 md:mx-0 md:max-w-none md:grid-cols-2 md:gap-16 md:items-start">
        <div className="mx-auto w-full max-w-[min(100%,420px)] md:mx-0">
          <GlobeLive markers={defaultParkingGlobeMarkers} speed={0.0025} />
        </div>
        <aside className="mx-auto w-full max-w-md md:mx-0 md:max-w-none md:pl-2">
          <div className="space-y-2">
            <h3 className="flex items-center gap-2 text-lg font-medium tracking-tight text-foreground md:text-xl">
              <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              Города на карте
            </h3>
            <p className="text-sm leading-snug text-muted-foreground">
              Метки XPARK на сфере — те же демо-площадки.
            </p>
          </div>
          <ul
            className="mt-8 grid grid-cols-1 gap-x-12 gap-y-3 sm:grid-cols-2"
            aria-label="Демо-города на глобусе"
          >
            {defaultParkingGlobeMarkers.map((hub) => (
              <li
                key={hub.id}
                className="flex min-h-11 items-center gap-3 text-[15px] leading-none text-foreground"
              >
                <span
                  className="select-none text-lg leading-none"
                  aria-hidden
                >
                  {demoGlobeCityFlagEmoji[hub.id] ?? "🌐"}
                </span>
                <span className="font-normal tracking-tight">
                  {hub.label ?? hub.id}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  </section>
)

const VideoSection = () => (
  <section className="py-24 md:py-36 bg-muted/30">
    <div className="mx-auto max-w-5xl px-6">
      <div className="text-center mb-14">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Демо</p>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Посмотрите, как это работает
        </h2>
        <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
          От поиска парковки до въезда — весь процесс за пару минут
        </p>
      </div>

      <div className="relative">
        <div className="absolute -inset-4 rounded-3xl bg-gradient-to-b from-foreground/5 to-transparent -z-10" />
        <VideoPlayer
          src="/video-xpark.mp4"
          className="aspect-video shadow-2xl shadow-black/10 ring-1 ring-black/5"
        />
      </div>
    </div>
  </section>
)

const newsItems = [
  {
    title: "XPARK подключают к городским системам",
    description: "Интеграции · март 2026",
    src: "/news-poster1.png",
    body: (
      <>
        <h4 className="text-base font-medium text-foreground">Единое окно для операторов</h4>
        <p className="leading-relaxed">
          Мы тестируем обмен данными о занятости с городскими диспетчерскими сервисами: меньше
          «тёмных» зон на карте и точнее прогноз свободных мест у крупных узлов.
        </p>
        <h4 className="text-base font-medium text-foreground">Что дальше</h4>
        <p className="leading-relaxed">
          Пилоты запланированы в нескольких районах; после согласования регламентов драйверы увидят
          обновлённые статусы прямо в приложении XPARK без переключения между картами.
        </p>
      </>
    ),
  },
  {
    title: "Зоны для электромобилей на карте",
    description: "Продукт · февраль 2026",
    src: "/news-poster2.png",
    body: (
      <>
        <h4 className="text-base font-medium text-foreground">Фильтр «только EV»</h4>
        <p className="leading-relaxed">
          В поиске парковок появился фильтр по местам с зарядкой: тип разъёма, мощность и
          доступность отображаются до бронирования, чтобы не тратить время на круги по этажам.
        </p>
        <h4 className="text-base font-medium text-foreground">Партнёры-сети</h4>
        <p className="leading-relaxed">
          Подключены первые площадки с зарядными хабами: бронь парковки и старт сессии зарядки
          сводим к одному сценарию в интерфейсе (где поддерживает оператор).
        </p>
      </>
    ),
  },
  {
    title: "Обновление приложения: быстрее QR и история",
    description: "Релиз · январь 2026",
    src: "/new-poster3.png",
    body: (
      <>
        <h4 className="text-base font-medium text-foreground">QR на въезде</h4>
        <p className="leading-relaxed">
          Экран активной брони открывается на долю секунды быстрее, яркость и контраст QR
          подстраиваются под освещение — меньше повторных сканирований у шлагбаума.
        </p>
        <h4 className="text-base font-medium text-foreground">История и квитанции</h4>
        <p className="leading-relaxed">
          История поездок сгруппирована по месяцам, PDF-квитанции для бизнес-поездок можно выгрузить
          одним нажатием. Старые брони не теряются при смене устройства.
        </p>
      </>
    ),
  },
] as const

const NewsSection = () => (
  <section
    id="news"
    className="bg-muted/25 py-24 dark:bg-transparent md:py-32"
    aria-labelledby="news-heading"
  >
    <div className="mx-auto max-w-7xl px-6">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Новости
        </p>
        <h2 id="news-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
          События и обновления
        </h2>
        <p className="mt-4 text-pretty text-muted-foreground leading-relaxed">
          Коротко о том, что меняется в XPARK: интеграции, функции приложения и площадки.
          Нажмите на карточку, чтобы прочитать полностью.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {newsItems.map((item) => (
          <ExpandableCard
            key={item.title}
            title={item.title}
            description={item.description}
            src={item.src}
            classNameExpanded="[&_h4]:scroll-mt-4"
          >
            {item.body}
          </ExpandableCard>
        ))}
      </div>
    </div>
  </section>
)

const CTASection = () => (
  <section className="relative overflow-hidden py-24 md:py-36">
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,hsl(var(--foreground)/0.08),transparent)]"
    />

    <div className="mx-auto max-w-3xl px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Начните сейчас
      </p>
      <h2 className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
        Готовы попробовать?
      </h2>
      <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
        Регистрация занимает 30 секунд. Забронируйте первое место и убедитесь, как это просто.
      </p>

      <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Button asChild size="lg">
          <Link href="/auth/register">
            Создать аккаунт
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/auth/login">
            Уже есть аккаунт? Войти
          </Link>
        </Button>
      </div>

      <p className="mt-6 text-xs text-muted-foreground/60">
        Без обязательств. Отмена в любой момент.
      </p>
    </div>
  </section>
)
