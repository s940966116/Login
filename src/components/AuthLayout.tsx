import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { ThemeToggle } from '@/theme/ThemeToggle'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-card text-foreground sm:bg-background sm:p-6">
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
        <ThemeToggle />
      </div>
      <main className="w-full sm:max-w-[400px]">
        <Card className="rounded-none py-8 ring-0 sm:rounded-xl sm:shadow-sm sm:ring-1">
          <CardContent className="flex flex-col gap-6 px-6 sm:px-8">{children}</CardContent>
        </Card>
      </main>
    </div>
  )
}
