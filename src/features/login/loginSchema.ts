import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().min(1, '請輸入 Email').pipe(z.email('Email 格式不正確')),
  password: z.string().min(1, '請輸入密碼'),
  rememberMe: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>
