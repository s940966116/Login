import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { mockSystemTheme } from './helpers/systemTheme'
import App from '@/App'

vi.mock('@/api/auth', async (importActual) => ({
  ...(await importActual<typeof import('@/api/auth')>()),
  getLoginContext: vi.fn().mockResolvedValue({ clientName: 'Portal' }),
}))

beforeEach(() => {
  mockSystemTheme('light')
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

test('根路徑轉到登入頁', () => {
  renderAt('/')
  expect(screen.getByText('Star')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '切換為深色模式' })).toBeInTheDocument()
})

test('登入頁顯示 logo 與主題按鈕', () => {
  renderAt('/login')
  expect(screen.getByText('Star')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '切換為深色模式' })).toBeInTheDocument()
})

test('註冊頁是佔位頁', () => {
  renderAt('/register')
  expect(screen.getByRole('heading', { name: '註冊' })).toBeInTheDocument()
  expect(screen.getByText('即將推出')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '返回登入' })).toHaveAttribute('href', '/login')
})

test('忘記密碼頁是佔位頁', () => {
  renderAt('/forgot-password')
  expect(screen.getByRole('heading', { name: '忘記密碼' })).toBeInTheDocument()
  expect(screen.getByText('即將推出')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '返回登入' })).toHaveAttribute('href', '/login')
})

test('未知路徑轉到登入頁', () => {
  renderAt('/nope')
  expect(screen.getByRole('button', { name: '切換為深色模式' })).toBeInTheDocument()
  expect(screen.queryByText('即將推出')).not.toBeInTheDocument()
})
