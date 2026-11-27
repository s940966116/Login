# Login

Star 帳號的登入頁。Star 是一組共用同一個帳號的 app，這個專案負責身分驗證服務（Identity Provider）的畫面：使用者從其他 Star app 被導過來，在這裡登入後再回去。

目前後端是假的（見「測試帳號」），之後會接上 auth-server。

## 技術

- React + TypeScript
- Vite
- Tailwind CSS
- React Router
- shadcn/ui（元件，原始碼在 `src/components/ui`）
- react-hook-form + zod（表單與驗證）
- Vitest + React Testing Library（測試）

## 開發

```bash
npm install
npm run dev
```

開啟 http://localhost:5173

## 測試帳號

登入 API 目前是寫死的假資料，在 `src/api/auth.ts`。

| Email | 密碼 | 結果 |
|---|---|---|
| `demo@star.dev` | `Password123!` | 登入成功 |
| `offline@star.dev` | 任意 | 模擬連線失敗 |
| 其他 | 任意 | 帳號或密碼錯誤 |

## 測試

```bash
npm test
```

## 建置

```bash
npm run build
```

## 主題

顏色集中定義在 `src/index.css` 的 `:root`（淺色）和 `.dark`（深色）。元件只使用 `bg-primary`、`text-muted-foreground` 這類變數名稱，不直接寫色碼，所以改這一個檔就能換掉整體配色，其他 Star app 也可以沿用同一份設定。
