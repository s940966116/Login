import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FocusEvent } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { login } from '@/api/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { loginSchema, type LoginFormValues } from './loginSchema'

type ServerError = 'invalid-credentials' | 'network'

const SERVER_ERROR_MESSAGE: Record<ServerError, string> = {
  // 帳號不存在、密碼錯誤、帳號被鎖都用同一句，避免被用來試探哪些帳號存在
  'invalid-credentials': '帳號或密碼錯誤',
  network: '無法連線，請稍後再試',
}

const linkClass =
  'rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50'

/**
 * 欄位下方的錯誤訊息。不管有沒有錯誤都先保留一行的高度，
 * 這樣訊息出現時下方的內容不會被往下推。
 * （若版面在按下滑鼠的瞬間位移，使用者原本要點的連結或按鈕會點不到。）
 */
function FieldError({
  id,
  message,
  className,
}: {
  id: string
  message?: string
  className?: string
}) {
  return (
    <div data-slot="field-error" className={cn('min-h-5 text-sm text-destructive', className)}>
      {message && (
        <p id={id} role="alert">
          {message}
        </p>
      )}
    </div>
  )
}

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const {
    register,
    handleSubmit,
    control,
    resetField,
    setFocus,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    // 送出時才做完整驗證。Email 格式另外在離開欄位時檢查（見下方 register 的 onBlur），
    // 但空白欄位離開時不報錯：游標一開始就在 Email，使用者還沒打字就去點別處不該被罵
    mode: 'onSubmit',
    // 送出過一次之後也一樣不在打字時驗證（預設會變成邊打邊驗）。
    // 相對地，使用者一開始修改某個欄位，就先把該欄位的舊錯誤清掉（見 register 的 onChange）
    reValidateMode: 'onSubmit',
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  const [serverError, setServerError] = useState<ServerError | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  // isSubmitting 要等下一次 render 才會變 true，用 ref 擋住這之間的重複送出
  const submittingRef = useRef(false)

  const id = useId()
  const emailId = `${id}-email`
  const emailErrorId = `${id}-email-error`
  const passwordId = `${id}-password`
  const passwordErrorId = `${id}-password-error`

  // 帳密錯誤時把游標移到密碼欄。要等表單解除鎖定（isSubmitting 變回 false）後才能 focus
  useEffect(() => {
    if (!isSubmitting && serverError === 'invalid-credentials') {
      setFocus('password')
    }
  }, [isSubmitting, serverError, setFocus])

  async function onSubmit(values: LoginFormValues) {
    if (submittingRef.current) return
    submittingRef.current = true
    setServerError(null)

    try {
      const result = await login(values)
      if (result.ok) {
        onSuccess()
      } else {
        resetField('password')
        setServerError('invalid-credentials')
      }
    } catch {
      // 連不上或任何沒預期到的錯誤：保留使用者輸入的內容，讓他可以直接重試
      setServerError('network')
    } finally {
      submittingRef.current = false
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      noValidate
      className="flex flex-col gap-1"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          type="email"
          autoComplete="username"
          autoFocus
          placeholder="you@example.com"
          className="h-10"
          disabled={isSubmitting}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? emailErrorId : undefined}
          {...register('email', {
            onChange: () => clearErrors('email'),
            onBlur: (event: FocusEvent<HTMLInputElement>) => {
              if (event.target.value.trim() !== '') void trigger('email')
            },
          })}
        />
        <FieldError id={emailErrorId} message={errors.email?.message} />
      </div>

      {/*
        「忘記密碼？」畫面上在密碼欄的右上角，但在程式碼裡排在密碼欄之後，
        這樣從 Email 按 Tab 會直接到密碼欄，不會先停在連結上。位置用 grid 指定。
      */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-2">
        <Label htmlFor={passwordId} className="col-start-1 row-start-1">
          密碼
        </Label>
        <div className="relative col-span-2 row-start-2">
          <Input
            id={passwordId}
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            className="h-10 pr-10"
            disabled={isSubmitting}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? passwordErrorId : undefined}
            {...register('password', { onChange: () => clearErrors('password') })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 text-muted-foreground"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        <Link
          to="/forgot-password"
          className={`col-start-2 row-start-1 text-sm ${linkClass}`}
        >
          忘記密碼？
        </Link>
        <FieldError
          id={passwordErrorId}
          message={errors.password?.message}
          className="col-span-2 row-start-3"
        />
      </div>

      {/* 用 label 包住，點「記住我」的文字也能勾選 */}
      <Label className="w-fit font-normal text-muted-foreground">
        <Controller
          control={control}
          name="rememberMe"
          render={({ field }) => (
            <Checkbox
              ref={field.ref}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked)}
              onBlur={field.onBlur}
              disabled={isSubmitting}
            />
          )}
        />
        記住我
      </Label>

      {serverError && (
        <Alert
          variant="destructive"
          className="mt-3 *:data-[slot=alert-description]:text-destructive"
        >
          <AlertDescription>{SERVER_ERROR_MESSAGE[serverError]}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" className="mt-3 h-10 w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
        {isSubmitting ? '登入中…' : '登入'}
      </Button>

      <p className="mt-3 text-center text-sm text-muted-foreground">
        還沒有帳號？{' '}
        <Link to="/register" className={linkClass}>
          註冊
        </Link>
      </p>
    </form>
  )
}
