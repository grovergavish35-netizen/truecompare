
import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  NODE_ENV: z
    .enum([
      'development',
      'production',
      'test',
    ])
    .default('development'),

  FRONTEND_ORIGIN: z
    .string()
    .url()
    .refine((value) => {
      try {
        const url = new URL(value)

        return (
          ['http:', 'https:'].includes(
            url.protocol,
          ) &&
          url.origin === value
        )
      } catch {
        return false
      }
    }, 'Must be a valid HTTP or HTTPS origin')
    .default('http://localhost:5173'),

  GEMINI_API_KEY: z
    .string()
    .trim()
    .default(''),

  GEMINI_MODEL: z
    .string()
    .trim()
    .default(''),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error(
    '[TrueCompare] Invalid environment configuration:',
  )

  for (const issue of result.error.issues) {
    console.error(
      `- ${issue.path.join('.')}: ${issue.code}`,
    )
  }

  process.exit(1)
}

export const env = Object.freeze(result.data)

export const isGeminiConfigured =
  env.GEMINI_API_KEY.length > 0 &&
  env.GEMINI_MODEL.length > 0

export const isProduction =
  env.NODE_ENV === 'production'
