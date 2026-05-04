import Link from "next/link"

export const Footer = () => {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <svg
                width="22"
                height="22"
                viewBox="0 0 426 436"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M0 100.38C0 176.745 0.293013 201.74 1.22601 204.853C2.91601 210.492 8.568 215.895 14.284 217.334C17.614 218.173 45.631 218.493 115.691 218.493H212.496L106.998 324.006L1.5 429.519L104.5 429.256L207.5 428.993L214.5 425.679C221.019 422.592 224.781 419.09 269.279 374.683L317.059 327.001L371.279 381.321L425.5 435.641L425.781 335.817C425.995 259.992 425.771 234.928 424.851 231.563C423.345 226.056 417.511 220.006 412.315 218.564C409.75 217.851 376.706 217.502 311.502 217.499L214.504 217.493L319.252 112.741C376.863 55.128 424 7.64299 424 7.21899C424 6.79499 377.538 6.57 320.75 6.72L217.5 6.993L211.5 9.76399C206.191 12.216 199.998 18.058 157.701 60.514C131.412 86.902 109.588 108.493 109.205 108.493C108.821 108.493 84.093 84.082 54.253 54.246L0 0V100.38Z"
                  fill="currentColor"
                />
              </svg>
              <span className="text-lg font-bold tracking-tight">XPARK</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Умная парковка нового поколения. Бронирование за секунды, оплата в один клик.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Продукт</h4>
            <ul className="space-y-3 text-sm">
              {[
                { name: "Возможности", href: "#features" },
                { name: "Как работает", href: "#how-it-works" },
                { name: "FAQ", href: "#faq" },
              ].map((l) => (
                <li key={l.name}>
                  <Link href={l.href} className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Компания</h4>
            <ul className="space-y-3 text-sm">
              {["О нас", "Контакты", "Вакансии"].map((name) => (
                <li key={name}>
                  <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Правовое</h4>
            <ul className="space-y-3 text-sm">
              {["Конфиденциальность", "Условия", "Оферта"].map((name) => (
                <li key={name}>
                  <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} XPARK. Все права защищены.
          </p>
          <div className="flex gap-4">
            <Link
              href="#"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              aria-label="Telegram"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
