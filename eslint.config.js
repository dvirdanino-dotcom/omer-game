import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'public/sw.js', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // The art scripts run in Node, not in the browser.
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: { process: 'readonly', console: 'readonly', Buffer: 'readonly' } } },
);
