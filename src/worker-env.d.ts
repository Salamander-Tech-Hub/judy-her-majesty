interface D1Result {
  results?: unknown[]
  success: boolean
  meta?: { changes?: number }
}

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement
  first: <T = unknown>() => Promise<T | null>
  all: <T = unknown>() => Promise<{ results: T[] }>
  run: () => Promise<D1Result>
}

interface D1Database {
  prepare: (query: string) => D1PreparedStatement
  batch: (statements: D1PreparedStatement[]) => Promise<D1Result[]>
}

interface CloudflareBindings {
  DB: D1Database
  CF_ACCESS_TEAM_DOMAIN?: string
  CF_ACCESS_AUD?: string
  DEV_USER_EMAIL?: string
}

declare module 'cloudflare:workers' {
  export const env: CloudflareBindings
}
