// prisma.config.ts
import { defineConfig, env } from 'prisma/config';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('PRISMA_DATABASE_URL')
  }
});