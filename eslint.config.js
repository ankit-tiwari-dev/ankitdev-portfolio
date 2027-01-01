import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist', 'blender'] },
  {
    ...js.configs.recommended,
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.browser },
  },
]
