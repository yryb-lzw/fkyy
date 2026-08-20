import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './server/database/tables.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/visitor_appointment',
  },
});
