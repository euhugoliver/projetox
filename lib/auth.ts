import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { eq } from 'drizzle-orm'
import { db, pool } from '@/lib/db'
import { user as userTable } from '@/lib/db/schema'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Hosts do preview do v0, onde o app roda em iframe cross-site. */
const V0_PREVIEW_HOST_SUFFIXES = ['.v0.build', '.v0.dev', '.v0.app']

function isV0PreviewOrigin(origin: string): boolean {
  try {
    const { hostname, protocol } = new URL(origin)
    return protocol === 'https:' && V0_PREVIEW_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  } catch {
    return false
  }
}

/** Origem da própria requisição: o caso same-origin nunca é CSRF. */
function ownOrigin(request?: Request): string | null {
  const origin = request?.headers.get('origin')
  const host = request?.headers.get('host')
  if (!origin || !host) return null
  try {
    return new URL(origin).host === host ? origin : null
  } catch {
    return null
  }
}

function generateReferralCode(): string {
  let code = ''
  for (let index = 0; index < 6; index += 1) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return `SNAKE-${code}`
}

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'player', input: false },
      phone: { type: 'string', required: false, input: true },
      referralCode: { type: 'string', required: false, input: false },
      referredBy: { type: 'string', required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          const raw = (newUser as { referredBy?: unknown }).referredBy
          let referredBy: string | null = null

          if (typeof raw === 'string' && raw.trim().length > 0) {
            const code = raw.trim().toUpperCase()
            const referrer = await db
              .select({ id: userTable.id })
              .from(userTable)
              .where(eq(userTable.referralCode, code))
              .limit(1)
            if (referrer.length > 0) referredBy = code
          }

          return { data: { ...newUser, referralCode: generateReferralCode(), referredBy } }
        },
      },
    },
  },
  trustedOrigins: (request) => {
    const origins = [
      ...(process.env.NODE_ENV === 'development'
        ? [
            'http://localhost:3000',
            ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
            ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
            ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
            ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
          ]
        : []),
      ...(process.env.NODE_ENV === 'production'
        ? [
            ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
            ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
              ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
              : []),
          ]
        : []),
    ]

    const own = ownOrigin(request)
    if (own) origins.push(own)

    // O preview do v0 serve o app em um host próprio; sem liberá-lo o cadastro
    // e o login falham com "Invalid origin" dentro do iframe.
    const origin = request?.headers.get('origin')
    if (process.env.NODE_ENV === 'development' && origin && isV0PreviewOrigin(origin)) {
      origins.push(origin)
    }

    return origins
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // O preview do v0 roda em iframe cross-site: sem estes atributos o
          // navegador descarta o cookie de sessão e o login parece não funcionar.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
  plugins: [nextCookies()],
})
