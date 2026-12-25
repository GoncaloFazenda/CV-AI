import { defineConfig, globalIgnores } from 'eslint/config';
import coreVitals from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';

export default defineConfig([
  ...coreVitals,
  ...ts,
  { settings: { next: { rootDir: 'apps/web/' } } },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  globalIgnores([
    '**/.next/**',
    '**/node_modules/**',
    '**/next-env.d.ts',
    '**/migrations/**',
    'coverage/**',
    'test-results/**',
    'playwright-report/**',
    'artifacts/**',
  ]),
]);
