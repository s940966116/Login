import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import { login, NetworkError, type LoginResult } from '@/api/auth'
import { LoginForm } from './LoginForm'

vi.mock('@/api/auth', async (importActual) => ({
  ...(await importActual<typeof import('@/api/auth')>()),
  login: vi.fn(),
}))

const loginMock = vi.mocked(login)

beforeEach(() => {
  loginMock.mockReset()
  loginMock.mockResolvedValue({ ok: true })
})

function setup() {
  const onSuccess = vi.fn()
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <LoginForm onSuccess={onSuccess} />
    </MemoryRouter>,
  )
  return {
    user,
    onSuccess,
    email: screen.getByLabelText('Email') as HTMLInputElement,
    password: screen.getByLabelText('密碼') as HTMLInputElement,
    submit: screen.getByRole('button', { name: '登入' }),
  }
}

/** 讓 login 停在「等待回應」的狀態，由測試決定何時回應。 */
function pendingLogin() {
  let resolve!: (result: LoginResult) => void
  loginMock.mockReturnValue(
    new Promise<LoginResult>((r) => {
      resolve = r
    }),
  )
  return { resolve }
}

test('一開始游標在 Email', () => {
  const { email } = setup()
  expect(email).toHaveFocus()
})

test('輸入框有密碼管理員需要的屬性', () => {
  const { email, password } = setup()
  expect(email).toHaveAttribute('type', 'email')
  expect(email).toHaveAttribute('autocomplete', 'username')
  expect(password).toHaveAttribute('type', 'password')
  expect(password).toHaveAttribute('autocomplete', 'current-password')
})

test('輸入過程中不顯示錯誤', async () => {
  const { user, email } = setup()
  await user.type(email, 'abc')
  expect(screen.queryByText('Email 格式不正確')).not.toBeInTheDocument()
})

test('離開欄位時檢查 Email 格式', async () => {
  const { user, email } = setup()
  await user.type(email, 'abc')
  await user.tab()
  expect(await screen.findByText('Email 格式不正確')).toBeInTheDocument()
  expect(email).toHaveAttribute('aria-invalid', 'true')
})

test('空白送出時顯示必填錯誤並聚焦第一個錯誤', async () => {
  const { user, email, submit } = setup()
  await user.click(submit)
  expect(await screen.findByText('請輸入 Email')).toBeInTheDocument()
  expect(screen.getByText('請輸入密碼')).toBeInTheDocument()
  expect(email).toHaveFocus()
  expect(loginMock).not.toHaveBeenCalled()
})

test('送出時 Email 去空白、密碼原樣', async () => {
  const { user, email, password, submit } = setup()
  await user.type(email, '  demo@star.dev ')
  await user.type(password, ' pw ')
  await user.click(screen.getByRole('checkbox', { name: '記住我' }))
  await user.click(submit)
  await waitFor(() =>
    expect(loginMock).toHaveBeenCalledWith({
      email: 'demo@star.dev',
      password: ' pw ',
      rememberMe: true,
    }),
  )
})

test('預設不勾記住我', async () => {
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'pw')
  await user.click(submit)
  await waitFor(() => expect(loginMock).toHaveBeenCalledTimes(1))
  expect(loginMock.mock.calls[0][0].rememberMe).toBe(false)
})

test('按 Enter 可送出', async () => {
  const { user, email, password } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'pw{Enter}')
  await waitFor(() => expect(loginMock).toHaveBeenCalledTimes(1))
})

test('登入中鎖定表單', async () => {
  pendingLogin()
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'pw')
  await user.click(submit)

  const busyButton = await screen.findByRole('button', { name: '登入中…' })
  expect(busyButton).toBeDisabled()
  expect(email).toBeDisabled()
  expect(password).toBeDisabled()
})

test('登入中不會重複送出', async () => {
  pendingLogin()
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'pw')
  await user.click(submit)

  const busyButton = await screen.findByRole('button', { name: '登入中…' })
  await user.click(busyButton)
  await user.keyboard('{Enter}')

  expect(loginMock).toHaveBeenCalledTimes(1)
})

test('帳密錯誤時清空密碼並聚焦', async () => {
  loginMock.mockResolvedValue({ ok: false, error: 'INVALID_CREDENTIALS' })
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'wrong')
  await user.click(submit)

  expect(await screen.findByRole('alert')).toHaveTextContent('帳號或密碼錯誤')
  expect(password).toHaveValue('')
  await waitFor(() => expect(password).toHaveFocus())
  expect(email).toHaveValue('demo@star.dev')
  expect(email).toBeEnabled()
  expect(screen.getByRole('button', { name: '登入' })).toBeEnabled()
})

test('連線失敗時保留輸入', async () => {
  loginMock.mockRejectedValue(new NetworkError())
  const { user, email, password, submit } = setup()
  await user.type(email, 'offline@star.dev')
  await user.type(password, 'pw')
  await user.click(submit)

  expect(await screen.findByRole('alert')).toHaveTextContent('無法連線，請稍後再試')
  expect(email).toHaveValue('offline@star.dev')
  expect(password).toHaveValue('pw')
  expect(screen.getByRole('button', { name: '登入' })).toBeEnabled()
})

test('未預期的錯誤當作連線失敗', async () => {
  loginMock.mockRejectedValue(new Error('boom'))
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'pw')
  await user.click(submit)

  expect(await screen.findByRole('alert')).toHaveTextContent('無法連線，請稍後再試')
})

test('重新送出時先清掉舊的錯誤', async () => {
  loginMock.mockResolvedValueOnce({ ok: false, error: 'INVALID_CREDENTIALS' })
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'wrong')
  await user.click(submit)
  expect(await screen.findByRole('alert')).toHaveTextContent('帳號或密碼錯誤')

  pendingLogin()
  await user.type(password, 'again')
  await user.click(screen.getByRole('button', { name: '登入' }))

  await screen.findByRole('button', { name: '登入中…' })
  expect(screen.queryByText('帳號或密碼錯誤')).not.toBeInTheDocument()
})

test('成功時通知上層', async () => {
  const { user, email, password, submit, onSuccess } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'Password123!')
  await user.click(submit)
  await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1))
})

test('可切換密碼顯示', async () => {
  const { user, password } = setup()
  await user.click(screen.getByRole('button', { name: '顯示密碼' }))
  expect(password).toHaveAttribute('type', 'text')

  await user.click(screen.getByRole('button', { name: '隱藏密碼' }))
  expect(password).toHaveAttribute('type', 'password')
})

test('有忘記密碼與註冊連結', () => {
  setup()
  expect(screen.getByRole('link', { name: '忘記密碼？' })).toHaveAttribute(
    'href',
    '/forgot-password',
  )
  expect(screen.getByRole('link', { name: '註冊' })).toHaveAttribute('href', '/register')
})

test('空白欄位離開時不顯示必填錯誤', async () => {
  // 游標一開始就在 Email；使用者什麼都還沒打就去點別的地方（例如「忘記密碼？」），不該被罵
  const { user } = setup()
  await user.tab()
  await user.tab()
  await user.tab()
  expect(screen.queryByText('請輸入 Email')).not.toBeInTheDocument()
  expect(screen.queryByText('請輸入密碼')).not.toBeInTheDocument()
})

test('錯誤訊息的位置預先保留，出現時不會推動下方內容', async () => {
  // 版面若在 mousedown 時位移，使用者原本要點的連結或按鈕會點不到
  const { user, email } = setup()
  const slots = () => document.querySelectorAll('[data-slot="field-error"]')
  expect(slots()).toHaveLength(2)

  await user.type(email, 'abc')
  await user.tab()
  await screen.findByText('Email 格式不正確')
  expect(slots()).toHaveLength(2)
  expect(slots()[0]).toHaveTextContent('Email 格式不正確')
})

test('從 Email 按 Tab 直接到密碼欄', async () => {
  // 「忘記密碼？」畫面上在密碼欄上方，但不該擋在 Email 和密碼之間的 Tab 順序上
  const { user, email, password } = setup()
  await user.type(email, 'demo@star.dev')
  await user.tab()
  expect(password).toHaveFocus()
})

test('點「記住我」的文字也可以勾選', async () => {
  const { user } = setup()
  await user.click(screen.getByText('記住我'))
  expect(screen.getByRole('checkbox', { name: '記住我' })).toBeChecked()
})

test('送出失敗後修改 Email 時不會邊打邊報錯', async () => {
  loginMock.mockResolvedValue({ ok: false, error: 'INVALID_CREDENTIALS' })
  const { user, email, password, submit } = setup()
  await user.type(email, 'demo@star.dev')
  await user.type(password, 'wrong')
  await user.click(submit)
  await screen.findByRole('alert')

  await user.clear(email)
  expect(screen.queryByText('請輸入 Email')).not.toBeInTheDocument()
  await user.type(email, 'ab')
  expect(screen.queryByText('Email 格式不正確')).not.toBeInTheDocument()
})

test('開始修正欄位時清掉該欄位的錯誤', async () => {
  const { user, email, password, submit } = setup()
  await user.click(submit)
  await screen.findByText('請輸入 Email')

  await user.type(email, 'a')
  expect(screen.queryByText('請輸入 Email')).not.toBeInTheDocument()
  expect(screen.getByText('請輸入密碼')).toBeInTheDocument()

  await user.type(password, 'x')
  expect(screen.queryByText('請輸入密碼')).not.toBeInTheDocument()
})
