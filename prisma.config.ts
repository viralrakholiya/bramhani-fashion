import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    // Allow `prisma generate` during install/build even before runtime DATABASE_URL is injected
    url:
      process.env.DATABASE_URL?.trim() ||
      'mysql://localhost:3306/storefront',
  },
});
