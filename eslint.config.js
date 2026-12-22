import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import tseslint from 'typescript-eslint'
import eslintConfigPrettier from 'eslint-config-prettier'

export default tseslint.config([
  { ignores: ['dist', 'dist-lib'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      jsxA11y.flatConfigs.recommended,
    ],
    plugins: {
      // eslint-plugin-react-hooks still ships its presets in legacy eslintrc "plugins: [name]"
      // shape, which flat config rejects — wire the plugin + its rule map in manually instead.
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...reactRefresh.configs.recommended.rules,
    },
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    // Headless core must stay routing-agnostic — a router import here would let routing
    // logic leak into "headless" behavior instead of staying in the consumer layer.
    files: ['src/sidemenu/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react-router-dom', message: 'Headless core must not depend on a router.' },
            { name: 'react-router', message: 'Headless core must not depend on a router.' },
          ],
        },
      ],
      // Context + hooks + provider intentionally share files here — not app UI, no HMR concern.
      'react-refresh/only-export-components': 'off',
    },
  },
  eslintConfigPrettier,
])
