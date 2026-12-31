// Checks formatting (Prettier) and common mistakes (ESLint); with --fix it rewrites the files with the right formatting.
//   npm run lint      npm run format
import fs from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import globals from 'globals';
import prettier from 'prettier';
import tseslint from 'typescript-eslint';

const FOLDERS = ['src', 'css', 'tests', 'tools', '.github'];
const FILES = ['index.html', 'package.json'];
const KINDS = /\.(ts|js|mjs|css|html|json|ya?ml)$/;
const fix = process.argv.includes('--fix');
const problems = [];

const walk = (folder) =>
  fs
    .readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(path.join(folder, entry.name)) : path.join(folder, entry.name),
    );
const files = [...FILES, ...FOLDERS.filter((folder) => fs.existsSync(folder)).flatMap(walk)].filter((file) =>
  KINDS.test(file),
);

for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const options = { ...(await prettier.resolveConfig(file)), filepath: file };
  if (await prettier.check(source, options)) continue;
  if (fix) fs.writeFileSync(file, await prettier.format(source, options));
  else problems.push(`${file}: formatting, run npm run format`);
}

const RULES = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { caughtErrors: 'none', ignoreRestSiblings: true, argsIgnorePattern: '^_' }],
  'no-dupe-keys': 'error',
  'no-redeclare': ['error', { builtinGlobals: false }],
  'no-unreachable': 'error',
  'no-constant-condition': ['error', { checkLoops: false }],
  'no-self-assign': 'error',
  'no-unsafe-finally': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'no-var': 'error',
  'prefer-const': 'error',
  'object-shorthand': 'error',
  'prefer-template': 'error',
};

// The game's scripts share their globals, as in the browser: they are checked together, in the order of the page
const page = fs.readFileSync('index.html', 'utf8');
const scripts = [...page.matchAll(/<script src="([^"?]+)/g)].map(([, src]) => src);
const lines = scripts.flatMap((file) =>
  fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .map((text, i) => ({ text, place: `${file}:${i + 1}` })),
);
const game = new ESLint({
  overrideConfigFile: true,
  overrideConfig: {
    languageOptions: { ecmaVersion: 2024, sourceType: 'script', globals: globals.browser },
    rules: RULES,
  },
});
const [result] = await game.lintText(lines.map(({ text }) => text).join('\n'));
for (const { line, message } of result.messages) problems.push(`${lines[line - 1]?.place}: ${message}`);

// Tests and tools run in Node, each on its own
const node = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    {
      languageOptions: { ecmaVersion: 2024, sourceType: 'commonjs', globals: globals.node },
      rules: RULES,
    },
    { files: ['**/*.mjs'], languageOptions: { sourceType: 'module' } },
  ],
});
const nodeFiles = files.filter((file) => /^(tests|tools)\/.*\.(js|mjs)$/.test(file));
for (const { filePath, messages } of await node.lintFiles(nodeFiles)) {
  for (const { line, message } of messages)
    problems.push(`${path.relative('.', filePath)}:${line}: ${message}`);
}

// The sources: nothing that switches the types off (the types themselves are checked by the build)
const types = new ESLint({
  overrideConfigFile: true,
  overrideConfig: {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { ts: tseslint.plugin },
    // the disable comments are for the rules of the compiled game, checked above
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      'ts/no-explicit-any': 'error',
      'ts/no-non-null-assertion': 'error',
      'ts/ban-ts-comment': [
        'error',
        { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false },
      ],
    },
  },
});
for (const { filePath, messages } of await types.lintFiles(files.filter((f) => f.endsWith('.ts')))) {
  for (const { line, message } of messages)
    problems.push(`${path.relative('.', filePath)}:${line}: ${message}`);
}

// Scripts in js/ that the page does not load yet: they must at least parse
for (const file of files.filter((f) => f.startsWith('js/') && f.endsWith('.js') && !scripts.includes(f))) {
  const [{ messages }] = await new ESLint({
    overrideConfigFile: true,
    overrideConfig: { languageOptions: { ecmaVersion: 2024, sourceType: 'script' } },
  }).lintText(fs.readFileSync(file, 'utf8'));
  for (const { line, message } of messages) problems.push(`${file}:${line}: ${message}`);
}

for (const problem of problems) console.error(problem);
console.log(problems.length ? `${problems.length} problems` : 'lint: all clean');
process.exitCode = problems.length ? 1 : 0;
