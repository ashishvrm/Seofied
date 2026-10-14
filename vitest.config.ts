import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Unit tests sit next to the code they test as `*.test.ts`. Coverage starts with the pure domain and lib layers. */
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/domain/**/*.ts', 'src/lib/**/*.ts'],
      exclude: ['**/*.test.ts', '**/*.d.ts', 'src/lib/supabase/database.types.ts'],
      reporter: ['text-summary', 'html'],
    },
  },
});
