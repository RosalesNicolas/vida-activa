import dotenv from 'dotenv'

dotenv.config({ quiet: true })

const nodeEnv = process.env.NODE_ENV || 'development'
const configuredJwtSecret = process.env.JWT_SECRET

if (
  nodeEnv === 'production' &&
  (!configuredJwtSecret || configuredJwtSecret.length < 32)
) {
  throw new Error(
    'JWT_SECRET must be configured with at least 32 characters in production',
  )
}

export const env = {
  port: process.env.PORT || 3000,
  dbStorage:
    process.env.DB_STORAGE ||
    './src/database/fitcoach.sqlite',
  jwtSecret: configuredJwtSecret || 'dev_secret',
  frontendUrl:
    process.env.FRONTEND_URL ||
    'http://localhost:5173',
  nodeEnv,

  emailHost: process.env.EMAIL_HOST || '',
  emailPort: Number(process.env.EMAIL_PORT || 587),
  emailSecure: process.env.EMAIL_SECURE === 'true',
  emailUser: process.env.EMAIL_USER || '',
  emailPassword: process.env.EMAIL_PASSWORD || '',
  emailFrom:
    process.env.EMAIL_FROM ||
    process.env.EMAIL_USER ||
    'no-reply@vidaactiva.local',
}

