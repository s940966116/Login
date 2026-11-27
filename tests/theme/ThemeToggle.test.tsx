import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { mockSystemTheme } from '../helpers/systemTheme'
import { ThemeToggle } from '@/theme/ThemeToggle'

beforeEach(() => {
  mockSystemTheme('light')
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('淺色時按鈕標示為切換為深色', () => {
  render(<ThemeToggle />)
  expect(screen.getByRole('button', { name: '切換為深色模式' })).toBeInTheDocument()
})

test('按下後套用深色並記住', async () => {
  const user = userEvent.setup()
  render(<ThemeToggle />)

  await user.click(screen.getByRole('button', { name: '切換為深色模式' }))

  expect(document.documentElement.classList.contains('dark')).toBe(true)
  expect(localStorage.getItem('star-theme')).toBe('dark')
  expect(screen.getByRole('button', { name: '切換為淺色模式' })).toBeInTheDocument()
})

test('再按一次回到淺色', async () => {
  const user = userEvent.setup()
  render(<ThemeToggle />)

  await user.click(screen.getByRole('button', { name: '切換為深色模式' }))
  await user.click(screen.getByRole('button', { name: '切換為淺色模式' }))

  expect(document.documentElement.classList.contains('dark')).toBe(false)
  expect(localStorage.getItem('star-theme')).toBe('light')
})

test('localStorage 寫入失敗時仍可切換', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota')
  })
  const user = userEvent.setup()
  render(<ThemeToggle />)

  await user.click(screen.getByRole('button', { name: '切換為深色模式' }))

  expect(document.documentElement.classList.contains('dark')).toBe(true)
})
