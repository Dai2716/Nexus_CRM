import 'dotenv/config';

export const env = {
  port: process.env.PORT || 4000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  accessTtl: '15m',
  refreshTtlDays: 7,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  aiModel: process.env.AI_MODEL || 'claude-sonnet-4-6',
};
