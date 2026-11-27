// 假的登入 API。
// 目前沒有後端，這裡用寫死的資料模擬 auth-server 的回應。
// 之後接上 auth-server 時，只需要把這兩個函式的內容換成真的 HTTP 呼叫，
// 型別和回傳格式維持不變，畫面就不用改。

export type LoginRequest = {
  email: string
  password: string
  rememberMe: boolean
}

export type LoginResult = { ok: true } | { ok: false; error: 'INVALID_CREDENTIALS' }

/** 使用者是從哪個 app 被導過來登入的。直接開登入頁時沒有來源，clientName 為 null。 */
export type LoginContext = { clientName: string | null }

/** 連不上伺服器（斷線、逾時等），和「帳密錯誤」是不同的情況。 */
export class NetworkError extends Error {
  constructor(message = '無法連線到伺服器') {
    super(message)
    this.name = 'NetworkError'
  }
}

const RESPONSE_DELAY_MS = 800
const DEMO_EMAIL = 'demo@star.dev'
const DEMO_PASSWORD = 'Password123!'
const OFFLINE_EMAIL = 'offline@star.dev'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getLoginContext(): Promise<LoginContext> {
  return { clientName: 'Portal' }
}

export async function login(request: LoginRequest): Promise<LoginResult> {
  await delay(RESPONSE_DELAY_MS)

  const email = request.email.trim().toLowerCase()

  if (email === OFFLINE_EMAIL) {
    throw new NetworkError()
  }

  // 帳號不存在和密碼錯誤回傳同一種錯誤，避免被用來試探哪些帳號存在
  if (email === DEMO_EMAIL && request.password === DEMO_PASSWORD) {
    return { ok: true }
  }
  return { ok: false, error: 'INVALID_CREDENTIALS' }
}
