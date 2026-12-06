// @ts-check
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      'reference/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Never import the read-only reference project.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/reference/**'],
              message: 'reference/ is read-only; never import from it.',
            },
          ],
        },
      ],
      // CLAUDE.md rule 6: never render user text with innerHTML.
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'Use textContent or React instead (XSS).' },
        { property: 'outerHTML', message: 'Use textContent or React instead (XSS).' },
        { property: 'insertAdjacentHTML', message: 'Use textContent or React instead (XSS).' },
      ],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    // packages/shared is imported by client AND server: no three.js, no DOM.
    files: ['packages/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'three', message: 'Keep three.js out of packages/shared (CLAUDE.md rule 9).' },
          ],
          patterns: [
            {
              group: ['three/*'],
              message: 'Keep three.js out of packages/shared (CLAUDE.md rule 9).',
            },
            {
              group: ['**/reference/**'],
              message: 'reference/ is read-only; never import from it.',
            },
          ],
        },
      ],
    },
  },
  {
    // React UI never touches three.js directly.
    files: ['apps/client/src/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'three', message: 'UI code must not import three.js (CLAUDE.md).' }],
          patterns: [
            { group: ['three/*'], message: 'UI code must not import three.js (CLAUDE.md).' },
          ],
        },
      ],
    },
  },
  {
    files: ['*.js', '*.ts', 'apps/server/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['apps/client/src/**/*.ts'],
    languageOptions: { globals: globals.browser },
  },
  prettier,
);
