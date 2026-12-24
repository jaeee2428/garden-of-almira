// Lint: catches mistakes, not style. The game's modules are plain scripts that share the global G (and BABYLON);
// the worker, tests and scripts are ES modules.
import js from '@eslint/js';
import globals from 'globals';

const mistakes = {
  'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', varsIgnorePattern: '^_', caughtErrors: 'none' }],
  'no-unreachable': 'error', 'no-dupe-keys': 'error', 'no-self-assign': 'error', 'no-redeclare': 'error',
  'no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],
  'no-constant-condition': ['error', { checkLoops: false }], 'no-empty': 'off', 'no-cond-assign': ['error', 'except-parens'],
};

export default [
  { ignores: ['public/vendor/**', 'docs/**', 'node_modules/**', '.wrangler/**', 'public/__test/**'] },
  js.configs.recommended,
  // the game: every module unpacks the shared kit (const { B, V3, ... } = G), so unused names there are normal, not mistakes
  { files: ['public/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, G: 'writable', BABYLON: 'readonly', AlmiraCloud: 'readonly' } }, rules: { ...mistakes, 'no-unused-vars': 'off' } },
  { files: ['public/js/avatar/rig-worker.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.worker } }, rules: mistakes },
  { files: ['src/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.serviceworker } }, rules: mistakes },
  { files: ['tests/**/*.mjs', 'scripts/**/*.mjs', 'eslint.config.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node, ...globals.browser, G: 'readonly', BABYLON: 'readonly', AlmiraCloud: 'readonly' } }, rules: mistakes },
];
