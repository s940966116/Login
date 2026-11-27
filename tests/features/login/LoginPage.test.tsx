import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { getLoginContext, login, type LoginContext } from '@/api/auth'
import { mockSystemTheme } from '../../helpers/systemTheme'
import { LoginPage } from '@/features/login/LoginPage'

vi.mock('@/api/auth', async (importActual) => ({
  ...(await importActual<typeof import('@/api/auth')>()),
  getLoginContext: vi.fn(),
  login: vi.fn(),
}))

const getLoginContextMock = vi.mocked(getLoginContext)
const loginMock = vi.mocked(login)

beforeEach(() => {
  mockSystemTheme('light')
  getLoginContextMock.mockReset()
  loginMock.mockReset()
  getLoginContextMock.mockResolvedValue({ clientName: 'Portal' })
  loginMock.mockResolvedValue({ ok: true })
  document.title = ''
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderPage() {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  )
}

async function signIn() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), 'demo@star.dev')
  await user.type(screen.getByLabelText('密碼'), 'Password123!')
  await user.click(screen.getByRole('button', { name: '登入' }))
}

test('顯示帶 app 名稱的副標', async () => {
  renderPage()
  expect(await screen.findByText('使用 Star 帳號登入，以繼續前往 Portal')).toBeInTheDocument()
})

test('沒有 app 名稱時顯示短副標', async () => {
  getLoginContextMock.mockResolvedValue({ clientName: null })
  renderPage()
  expect(await screen.findByText('使用 Star 帳號登入')).toBeInTheDocument()
  expect(screen.queryByText(/以繼續前往/)).not.toBeInTheDocument()
})

test('取得來源失敗時仍可登入', async () => {
  getLoginContextMock.mockRejectedValue(new Error('down'))
  renderPage()
  expect(await screen.findByText('使用 Star 帳號登入')).toBeInTheDocument()
  expect(screen.getByLabelText('Email')).toBeInTheDocument()
})

test('來源載入前就能使用表單', () => {
  getLoginContextMock.mockReturnValue(new Promise<LoginContext>(() => {}))
  renderPage()
  expect(screen.getByLabelText('Email')).toBeInTheDocument()
  expect(screen.getByText('使用 Star 帳號登入')).toBeInTheDocument()
})

test('登入成功後顯示前往訊息', async () => {
  renderPage()
  await screen.findByText('使用 Star 帳號登入，以繼續前往 Portal')

  await signIn()

  expect(await screen.findByText('登入成功，正在前往 Portal…')).toBeInTheDocument()
  expect(screen.queryByLabelText('Email')).not.toBeInTheDocument()
})

test('沒有 app 名稱時的成功訊息', async () => {
  getLoginContextMock.mockResolvedValue({ clientName: null })
  renderPage()
  await screen.findByText('使用 Star 帳號登入')

  await signIn()

  expect(await screen.findByText('登入成功')).toBeInTheDocument()
  expect(screen.queryByText(/正在前往/)).not.toBeInTheDocument()
})

test('設定分頁標題', () => {
  renderPage()
  expect(document.title).toBe('登入 · Star')
})
