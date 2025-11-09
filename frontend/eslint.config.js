import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default [
  { ignores: ['dist'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/no-unused-vars": 'warn',
      "@typescript-eslint/no-explicit-any": 'warn',
      'no-empty-pattern': 'off',
      'linebreak-style': ['error', 'unix'],
      'function-paren-newline': ['error', 'multiline-arguments'],
      'indent': ['error', 2, { "SwitchCase": 1, "ignoredNodes": ["FunctionExpression > .params"] }]
    },
  },
  // 删除对 CSS 文件的配置，避免 ESLint 尝试解析 CSS 文件
  // {
  //   files: ['**/*.{css,less,scss}'],
  //   rules: {
  //     'linebreak-style': ['error', 'unix'],
  //   },
  // }
];
