import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Unit tests sit next to the code they test as `*.test.ts`. Coverage covers the domain, lib and server layers. */
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // `server-only` throws outside Next's server build; tests run server modules directly.
      'server-only': fileURLToPath(new URL('./src/test/serverOnlyStub.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/domain/**/*.ts', 'src/lib/**/*.ts', 'src/server/**/*.ts'],
      exclude: ['**/*.test.ts', '**/*.d.ts', 'src/lib/supabase/database.types.ts', 'src/test/**'],
      reporter: ['text-summary', 'html'],
    },
  },
});
