import { createServerFn } from '@tanstack/react-start'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { requireUser } = await import('./auth.server')
    return requireUser()
  },
)

export const setDevEmail = createServerFn({ method: 'POST' })
  .validator((data: { email: string }) => {
    const email = data.email.trim().toLowerCase()
    if (!EMAIL_RE.test(email)) throw new Error('Enter a valid email')
    return { email }
  })
  .handler(async ({ data }) => {
    const { applyDevEmail } = await import('./auth.server')
    return applyDevEmail(data.email)
  })
