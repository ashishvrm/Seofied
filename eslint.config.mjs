import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Screens converted from the Claude Design prototype, and the prototype logic they render,
  // pass loosely typed view values around on purpose. The view values also carry the engine's
  // DOM refs (main area, Copilot thread), which the refs rule mistakes for render-time reads.
  {
    files: [
      'src/components/screens/**',
      'src/components/overlays/**',
      'src/components/Root.tsx',
      'src/engine/constants.ts',
      'src/engine/logic.ts',
      'src/data/demo.ts',
    ],
    rules: { '@typescript-eslint/no-explicit-any': 'off', '@typescript-eslint/ban-ts-comment': 'off', 'react-hooks/refs': 'off' },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;
