import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import pluginQuery from '@tanstack/eslint-plugin-query'

const TS = ['**/*.{ts,tsx}']
const WEB_SRC = ['apps/web/src/**/*.{ts,tsx}']
const EFFECT_FREE = ['apps/web/src/components/**/*.{ts,tsx}', 'apps/web/src/pages/**/*.{ts,tsx}']
const PAGES = ['apps/web/src/pages/**/*.{ts,tsx}']
const CONFIGS = ['**/*.config.ts']

const BANNED_PACKAGES = [
  {
    name: 'framer-motion',
    message: "Use the motion package: import { motion, AnimatePresence } from 'motion/react'.",
  },
  { name: 'react-router-dom', message: "React Router v7: import from 'react-router'." },
  { name: 'sonner', message: 'Toasts go through useToast() from context/ToastContext.' },
]

const EFFECT_IMPORT = {
  name: 'react',
  importNames: ['useEffect', 'useLayoutEffect'],
  message:
    'No effects in components/ or pages/. Fetch with a React Query hook in queries/, derive the value during render, handle it in the event handler, or move the effect into a hook in hooks/.',
}

const SUPABASE_CLIENT = {
  regex: '(^|/)lib/supabase$',
  message: 'Only apps/web/src/queries/ may import the Supabase client. Use or add a React Query hook in queries/.',
}

const TYPE_ASSERTION = {
  selector:
    "TSAsExpression:not([typeAnnotation.type='TSTypeReference'][typeAnnotation.typeName.name='const']), TSTypeAssertion:not([typeAnnotation.type='TSTypeReference'][typeAnnotation.typeName.name='const'])",
  message:
    'No type assertions. Narrow with a type guard, parse untrusted data at the boundary, annotate the variable, or use satisfies.',
}

const DEFAULT_EXPORT = {
  selector: "ExportDefaultDeclaration, ExportSpecifier[exported.name='default']",
  message: 'Use a named export. Default exports are only for route components in apps/web/src/pages/ and *.config.ts files.',
}

const INLINE_STYLE = {
  selector: "JSXAttribute[name.name='style'] ObjectExpression",
  message:
    'No inline style objects. Use Tailwind classes (arbitrary values like h-[420px] or bg-[var(--acc)]); for a per-stash accent use style={accentVars(...)}.',
}

const REACT_NAMESPACE_EFFECT = {
  selector: "MemberExpression[object.name='React'][property.name=/^use(Layout)?Effect$/]",
  message: EFFECT_IMPORT.message,
}

export default defineConfig([
  globalIgnores(['**/dist/', '.claude/', 'pyramid-stack/', 'design-system/', 'supabase/']),
  {
    files: TS,
    extends: [tseslint.configs.base],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['packages/shared/vitest.config.ts'],
          defaultProject: 'tsconfig.base.json',
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': ['error', { paths: BANNED_PACKAGES }],
      'no-restricted-syntax': ['error', TYPE_ASSERTION, DEFAULT_EXPORT, INLINE_STYLE],
    },
  },
  ...pluginQuery.configs['flat/recommended'].map((config) => ({ ...config, files: TS })),
  {
    files: WEB_SRC,
    ignores: ['apps/web/src/queries/**', 'apps/web/src/lib/supabase.ts'],
    rules: {
      'no-restricted-imports': ['error', { paths: BANNED_PACKAGES, patterns: [SUPABASE_CLIENT] }],
    },
  },
  {
    files: EFFECT_FREE,
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [...BANNED_PACKAGES, EFFECT_IMPORT], patterns: [SUPABASE_CLIENT] },
      ],
      'no-restricted-syntax': ['error', TYPE_ASSERTION, DEFAULT_EXPORT, INLINE_STYLE, REACT_NAMESPACE_EFFECT],
    },
  },
  {
    files: PAGES,
    rules: {
      'no-restricted-syntax': ['error', TYPE_ASSERTION, INLINE_STYLE, REACT_NAMESPACE_EFFECT],
    },
  },
  {
    files: CONFIGS,
    rules: {
      'no-restricted-syntax': ['error', TYPE_ASSERTION, INLINE_STYLE],
    },
  },
])
