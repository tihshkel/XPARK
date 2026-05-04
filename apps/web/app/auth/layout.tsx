import Link from "next/link"

const AuthLayout = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative overflow-hidden bg-foreground">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(0_0%_100%/0.03)_1px,transparent_1px),linear-gradient(to_bottom,hsl(0_0%_100%/0.03)_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-foreground to-transparent" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-background">
          <Link href="/" className="flex items-center gap-2.5 w-fit">
            <svg
              width="28"
              height="28"
              viewBox="0 0 426 436"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M0 100.38C0 176.745 0.293013 201.74 1.22601 204.853C2.91601 210.492 8.568 215.895 14.284 217.334C17.614 218.173 45.631 218.493 115.691 218.493H212.496L106.998 324.006L1.5 429.519L104.5 429.256L207.5 428.993L214.5 425.679C221.019 422.592 224.781 419.09 269.279 374.683L317.059 327.001L371.279 381.321L425.5 435.641L425.781 335.817C425.995 259.992 425.771 234.928 424.851 231.563C423.345 226.056 417.511 220.006 412.315 218.564C409.75 217.851 376.706 217.502 311.502 217.499L214.504 217.493L319.252 112.741C376.863 55.128 424 7.64299 424 7.21899C424 6.79499 377.538 6.57 320.75 6.72L217.5 6.993L211.5 9.76399C206.191 12.216 199.998 18.058 157.701 60.514C131.412 86.902 109.588 108.493 109.205 108.493C108.821 108.493 84.093 84.082 54.253 54.246L0 0V100.38Z"
                fill="white"
              />
            </svg>
            <span className="text-xl font-bold tracking-tight">XPARK</span>
          </Link>

          <div className="space-y-8 max-w-sm">
            <blockquote className="text-lg/relaxed font-light text-background/70">
              &ldquo;XPARK изменил мои поездки по городу. Бронирую место ещё до выхода из дома.&rdquo;
            </blockquote>
            <div>
              <p className="font-medium text-sm">Алексей Смирнов</p>
              <p className="text-xs text-background/50 mt-0.5">Ежедневный пользователь</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <header className="p-6 lg:p-8">
          <Link href="/" className="flex items-center gap-2 w-fit lg:hidden">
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
          </Link>
        </header>
        <main className="flex-1 flex items-center justify-center px-6 pb-16 lg:px-12">
          <div className="w-full max-w-sm">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default AuthLayout
