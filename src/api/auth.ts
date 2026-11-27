export type LoginRequest = {
  email: string
  password: string
  rememberMe: boolean
}

export type LoginResult = { ok: true } | { ok: false; error: 'INVALID_CREDENTIALS' }

export type LoginContext = { clientName: string | null }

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

  if (email === DEMO_EMAIL && request.password === DEMO_PASSWORD) {
    return { ok: true }
  }
  return { ok: false, error: 'INVALID_CREDENTIALS' }
}
