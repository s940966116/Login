import { z } from 'zod'

/**
 * 登入表單的驗證規則。
 * 登入時只檢查「有沒有填」和 Email 格式，不檢查密碼複雜度（那是註冊時的事）。
 * 密碼不做 trim：前後的空白也可能是密碼的一部分。
 */
export const loginSchema = z.object({
  email: z.string().trim().min(1, '請輸入 Email').pipe(z.email('Email 格式不正確')),
  password: z.string().min(1, '請輸入密碼'),
  rememberMe: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>
