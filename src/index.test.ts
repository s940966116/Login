/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const html = readFileSync('index.html', 'utf8')
const css = readFileSync('src/index.css', 'utf8')

test('index.html 使用繁體中文與 Star 標題', () => {
  expect(html).toContain('<html lang="zh-Hant">')
  expect(html).toContain('<title>登入 · Star</title>')
})

test('index.html 在 React 啟動前套用主題', () => {
  expect(html).toContain("localStorage.getItem('star-theme')")
  expect(html.indexOf('star-theme')).toBeLessThan(html.indexOf('/src/main.tsx'))
})

test('主題變數包含規格指定的顏色', () => {
  for (const hex of ['#f1f5f9', '#2563eb', '#0b1120', '#111827', '#10b981']) {
    expect(css).toContain(hex)
  }
})
