import { CircleCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getLoginContext } from '@/api/auth'
import { AuthLayout } from '@/components/AuthLayout'
import { BrandLogo } from '@/components/BrandLogo'
import { LoginForm } from './LoginForm'

export function LoginPage() {
  // 使用者是從哪個 app 被導過來的。還沒載入、載入失敗、或直接開登入頁時都是 null
  const [clientName, setClientName] = useState<string | null>(null)
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    document.title = '登入 · Star'
  }, [])

  useEffect(() => {
    let cancelled = false
    getLoginContext()
      .then((context) => {
        if (!cancelled) setClientName(context.clientName)
      })
      .catch(() => {
        // 拿不到來源不影響登入，只是副標少了 app 名稱
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (signedIn) {
    return (
      <AuthLayout>
        <BrandLogo />
        <div role="status" className="flex flex-col items-center gap-3 py-4 text-center">
          <CircleCheck className="size-10 text-primary" aria-hidden="true" />
          <p className="text-sm">
            {clientName ? `登入成功，正在前往 ${clientName}…` : '登入成功'}
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-3">
        <BrandLogo />
        <h1 className="text-center text-sm font-normal text-muted-foreground">
          {clientName ? `使用 Star 帳號登入，以繼續前往 ${clientName}` : '使用 Star 帳號登入'}
        </h1>
      </div>
      <LoginForm onSuccess={() => setSignedIn(true)} />
    </AuthLayout>
  )
}
