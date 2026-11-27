import { Link } from 'react-router'
import { AuthLayout } from '@/components/AuthLayout'
import { BrandLogo } from '@/components/BrandLogo'

/** 還沒做的頁面（註冊、忘記密碼）先用這個佔位。 */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <AuthLayout>
      <BrandLogo />
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-lg font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">即將推出</p>
      </div>
      <Link
        to="/login"
        className="rounded-sm text-center text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        返回登入
      </Link>
    </AuthLayout>
  )
}
