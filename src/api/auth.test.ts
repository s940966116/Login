import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { getLoginContext, login, NetworkError } from './auth'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/** 送出登入並把時間快轉到回應之後。 */
async function loginAndWait(email: string, password: string) {
  const promise = login({ email, password, rememberMe: false })
  // 先掛上 handler，避免 reject 時被當成未處理的錯誤
  const settled = promise.then(
    (value) => ({ status: 'resolved' as const, value }),
    (error: unknown) => ({ status: 'rejected' as const, error }),
  )
  await vi.advanceTimersByTimeAsync(800)
  return settled
}

test('getLoginContext 回傳 Portal', async () => {
  await expect(getLoginContext()).resolves.toEqual({ clientName: 'Portal' })
})

test('正確帳密登入成功', async () => {
  const result = await loginAndWait('demo@star.dev', 'Password123!')
  expect(result).toEqual({ status: 'resolved', value: { ok: true } })
})

test('Email 不分大小寫、忽略前後空白', async () => {
  const result = await loginAndWait('  Demo@Star.dev ', 'Password123!')
  expect(result).toEqual({ status: 'resolved', value: { ok: true } })
})

test('密碼錯誤', async () => {
  const result = await loginAndWait('demo@star.dev', 'wrong')
  expect(result).toEqual({
    status: 'resolved',
    value: { ok: false, error: 'INVALID_CREDENTIALS' },
  })
})

test('密碼多了空白視為錯誤', async () => {
  const result = await loginAndWait('demo@star.dev', 'Password123! ')
  expect(result).toEqual({
    status: 'resolved',
    value: { ok: false, error: 'INVALID_CREDENTIALS' },
  })
})

test('帳號不存在回傳同樣的錯誤', async () => {
  const result = await loginAndWait('nobody@star.dev', 'Password123!')
  expect(result).toEqual({
    status: 'resolved',
    value: { ok: false, error: 'INVALID_CREDENTIALS' },
  })
})

test('offline 帳號模擬連線失敗', async () => {
  const result = await loginAndWait('offline@star.dev', 'anything')
  expect(result.status).toBe('rejected')
  expect(result.status === 'rejected' && result.error).toBeInstanceOf(NetworkError)
})

test('回應前至少延遲 800ms', async () => {
  let settled = false
  void login({ email: 'demo@star.dev', password: 'Password123!', rememberMe: false }).then(() => {
    settled = true
  })

  await vi.advanceTimersByTimeAsync(799)
  expect(settled).toBe(false)

  await vi.advanceTimersByTimeAsync(1)
  expect(settled).toBe(true)
})
