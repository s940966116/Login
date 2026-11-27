import { afterEach, expect, test, vi } from 'vitest'
import { mockSystemTheme } from '../helpers/systemTheme'
import { applyTheme, getInitialTheme } from '@/theme/theme'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('已儲存 dark 時回傳 dark', () => {
  localStorage.setItem('star-theme', 'dark')
  mockSystemTheme('light')
  expect(getInitialTheme()).toBe('dark')
})

test('已儲存 light 時不管系統設定', () => {
  localStorage.setItem('star-theme', 'light')
  mockSystemTheme('dark')
  expect(getInitialTheme()).toBe('light')
})

test('沒有儲存時跟隨系統深色', () => {
  mockSystemTheme('dark')
  expect(getInitialTheme()).toBe('dark')
})

test('沒有儲存時跟隨系統淺色', () => {
  mockSystemTheme('light')
  expect(getInitialTheme()).toBe('light')
})

test('儲存值不合法時跟隨系統', () => {
  localStorage.setItem('star-theme', 'purple')
  mockSystemTheme('dark')
  expect(getInitialTheme()).toBe('dark')
})

test('localStorage 丟出例外時跟隨系統', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  mockSystemTheme('light')
  expect(getInitialTheme()).toBe('light')
})

test('applyTheme 切換 html 的 dark class', () => {
  applyTheme('dark')
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  applyTheme('light')
  expect(document.documentElement.classList.contains('dark')).toBe(false)
})
