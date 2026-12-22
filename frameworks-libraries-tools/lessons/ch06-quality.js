// Frameworks, Libraries & Tools · Chapter 6 · Code quality tools
window.LESSONS.push({
  id: 'linters',
  title: 'Linters: ESLint, Ruff, ktlint, SwiftLint and how rules work',
  summary: 'What a linter checks that a compiler does not, how rules read your code as a syntax tree, configuring rules and plugins, auto-fixes, and keeping the noise down.',
  sections: [
    { heading: 'The problem', html: `<p>Code reviews keep catching the same things: an unused variable, <code>==</code> instead of <code>===</code>, a missing <code>await</code>, a React hook called inside an <code>if</code>, a leftover <code>console.log</code>. Humans are slow and inconsistent at spotting these. A linter finds them in milliseconds, every time, before review.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>linter</b> is a tool that reads source code and reports patterns that are likely bugs or break team conventions. It does not run the code.</li><li>Each check is a <b>rule</b> with a level: <code>off</code>, <code>warn</code> or <code>error</code>. Many rules have <b>auto-fixes</b> (<code>eslint --fix</code>, <code>ruff check --fix</code>).</li><li><b>Plugins</b> add rules for frameworks: React hooks rules, Vue, Angular, accessibility (<code>jsx-a11y</code>), imports, testing libraries.</li><li><b>Configs</b> share rule sets: <code>eslint:recommended</code>, <code>typescript-eslint</code>'s <code>recommended</code>, Ruff's rule families (<code>E</code>, <code>F</code>, <code>B</code>, <code>I</code>).</li><li>It runs in the editor (squiggles), in a pre-commit hook and in CI.</li></ul><p>Edit the code in the widget and toggle rules to see what a linter reports.</p>` },
    { heading: 'Under the hood', html: `<p>The linter parses each file into an <b>abstract syntax tree (AST)</b>: nested objects like <code>{ type: 'BinaryExpression', operator: '==', left, right }</code>. Each rule registers visitors for node types; the linter walks the tree once and calls them. The <code>eqeqeq</code> rule just says "on every BinaryExpression whose operator is <code>==</code>, report". Scope analysis tells rules which variables are declared and used, which powers <code>no-unused-vars</code>. Type-aware rules (typescript-eslint's <code>no-floating-promises</code>) also ask the TypeScript compiler for types, which is slower but catches deeper bugs like un-awaited promises.</p><p>Fast new linters such as <b>Ruff</b> (Python, Rust), <b>Biome</b> and <b>oxlint</b> (JavaScript, Rust) reimplement hundreds of rules natively and run 10–100× faster.</p>` },
    { heading: 'Worked example', html: `<pre><code>// eslint.config.js (flat config)
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      eqeqeq: 'error',
      'no-console': ['warn', { allow: ['error'] }]
    } },
  { ignores: ['dist/'] }
];

# pyproject.toml
[tool.ruff.lint]
select = ["E", "F", "B", "I", "UP"]   # pycodestyle, pyflakes, bugbear, isort, pyupgrade</code></pre>` },
    { heading: 'In real tools', html: `<p>JavaScript/TypeScript: ESLint (+ typescript-eslint), Biome, oxlint. Python: Ruff (replaces flake8, isort, pyupgrade), Pylint. Kotlin: ktlint, detekt, Android Lint (also checks layouts, permissions and API levels). Swift: SwiftLint. Go: golangci-lint. CSS: Stylelint. Each has an editor extension so problems show while you type.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Hundreds of warnings everyone ignores: warnings that never fail anything are noise.</li><li><code>// eslint-disable</code> sprinkled everywhere without a reason.</li><li>Style rules (spacing, quotes) in the linter that fight the formatter.</li><li>Turning on every rule in a big legacy codebase at once.</li><li>Lint only in the editor, so CI and teammates differ.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Start from recommended configs plus framework plugins.</li><li>Make important rules errors; delete rules nobody acts on.</li><li>Leave formatting to the formatter (next lesson).</li><li>Require a comment when disabling a rule (<code>eslint-comments/require-description</code>).</li><li>Adopt new rules gradually: fix one rule across the codebase per PR, or lint only changed files at first.</li></ol>` }
  ],
  recap: [
    'Linters read code (as an AST) and report likely bugs and convention breaks.',
    'Rules have levels and often auto-fixes; plugins add framework rules.',
    'Type-aware rules use the compiler\'s types to catch deeper bugs.',
    'Ruff, Biome and oxlint are fast Rust-based linters.',
    'Few, meaningful errors beat hundreds of ignored warnings.'
  ],
  exercises: [
    {
      id: 'lint-eqeqeq', title: 'Write an eqeqeq rule',
      instructions: '<p>Write <code>eqeqeq(code)</code> returning an array of <code>{ line, message }</code> for every <code>==</code> or <code>!=</code> that is not part of <code>===</code> or <code>!==</code>. Lines are numbered from 1. Message: <code>"Expected \'===\' and instead saw \'==\'"</code> (or the <code>!==</code>/<code>!=</code> version). Ignore anything after <code>//</code> on a line. (Real linters use the AST; a careful scan is enough here.)</p>',
      starter: `function eqeqeq(code) {

}

console.log(eqeqeq('if (a == b) {}\\nif (c === d) {}\\nif (e != null) {} // x == y'));`,
      solution: `function eqeqeq(code) {
  const out = [];
  code.split('\\n').forEach((raw, i) => {
    const line = raw.split('//')[0];
    for (let j = 0; j < line.length - 1; j++) {
      const two = line.slice(j, j + 2);
      if ((two === '==' || two === '!=') && line[j + 2] !== '=' && line[j - 1] !== '=' && !(two === '==' && line[j - 1] === '!')) {
        const want = two === '==' ? '===' : '!==';
        out.push({ line: i + 1, message: "Expected '" + want + "' and instead saw '" + two + "'" });
        j++;
      } else if (two === '==' || two === '!=') {
        while (line[j + 1] === '=') j++;
      }
    }
  });
  return out;
}

console.log(eqeqeq('if (a == b) {}\\nif (c === d) {}\\nif (e != null) {} // x == y'));`,
      tests: `
        test('finds both', () => assertEqual(eqeqeq('if (a == b) {}\\nif (c === d) {}\\nif (e != null) {} // x == y'), [{ line: 1, message: "Expected '===' and instead saw '=='" }, { line: 3, message: "Expected '!==' and instead saw '!='" }]));
        test('strict ok', () => assertEqual(eqeqeq('a === b && c !== d'), []));
        test('assignment ok', () => assertEqual(eqeqeq('let x = 5;'), []));
      `,
      hint: 'Look at the characters just before and after each two-character match.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'lint-who', title: 'Linter, formatter or type checker?',
      instructions: '<p>Which tool should catch each problem?</p>',
      buckets: ['Linter', 'Formatter', 'Type checker'],
      items: [
        { text: 'A React hook called inside an if', bucket: 'Linter', why: 'rules-of-hooks.' },
        { text: 'Two-space vs four-space indentation', bucket: 'Formatter', why: 'Pure layout.' },
        { text: 'Passing a string where a number is expected', bucket: 'Type checker', why: 'Types.' },
        { text: 'A variable declared and never used', bucket: 'Linter', why: 'no-unused-vars.' },
        { text: 'Single vs double quotes', bucket: 'Formatter', why: 'Style.' },
        { text: 'Calling a method that does not exist on an object', bucket: 'Type checker', why: 'Property check.' }
      ],
      hint: 'Layout, likely bug pattern, or type?'
    }
  ],
  quiz: [
    { q: 'How do lint rules "see" your code?', options: ['As an abstract syntax tree', 'By running it', 'As pixels'], answer: 0, explain: 'Visitors on node types.' },
    { q: 'A type-aware lint rule additionally uses:', options: ['The TypeScript compiler\'s type information', 'The network', 'Git history'], answer: 0, explain: 'Slower, deeper.' },
    { q: 'Ruff replaces which Python tools?', options: ['flake8, isort, pyupgrade and more', 'pip', 'pytest'], answer: 0, explain: 'One fast tool.' },
    { q: 'Why avoid formatting rules in the linter?', options: ['They fight the formatter and create noise', 'They are slow', 'They are illegal'], answer: 0, explain: 'Let the formatter own layout.' },
    { q: 'Android Lint can also check:', options: ['Layouts, permissions and API levels', 'Only Kotlin syntax', 'Git'], answer: 0, explain: 'Platform-aware rules.' }
  ],
  project: {
    id: 'lint-project', title: 'Introduce linting to a legacy codebase', kind: 'decision',
    instructions: '<p>A 200,000-line TypeScript app has no linting. Turning on the recommended config shows 6,400 problems. Plan how to adopt it without stopping feature work.</p>',
    prompts: [{ label: 'Rollout phases.', rows: 5 }, { label: 'How you keep it from getting worse meanwhile.', rows: 3 }],
    checklist: ['Applies auto-fixes in a dedicated PR.', 'Starts with high-value rules as errors.', 'Lints changed files or uses a baseline.', 'Fixes remaining rules one at a time.', 'CI blocks new violations.'],
    model: '<p>Phase 1: add ESLint with recommended + typescript-eslint, run <code>--fix</code> in one mechanical PR (about 3,000 fixed). Phase 2: record a baseline of remaining problems (eslint-baseline or <code>--max-warnings</code> per folder) and make CI fail only on new ones; lint-staged checks touched files. Phase 3: each sprint, pick one rule (no-floating-promises first: real bugs), fix across the codebase, promote to error. Done when the baseline is empty.</p>',
    hint: 'Auto-fix, baseline, then one rule at a time.'
  }
});

window.LESSONS.push({
  id: 'formatters',
  title: 'Formatters: Prettier, Black, Ruff format, ktlint and swift-format',
  summary: 'Why teams hand layout to a tool, how opinionated formatters work (parse and reprint), editor and CI integration, and ending style debates for good.',
  sections: [
    { heading: 'The problem', html: `<p>A pull request changes three lines of logic and 140 lines of whitespace because the author's editor used different settings. Reviewers argue about trailing commas. Merge conflicts appear in lines nobody really changed. Formatting is important for readability but a terrible use of human attention.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>formatter</b> rewrites code layout (indentation, line breaks, quotes, spacing, trailing commas) into one canonical style. It never changes behaviour.</li><li><b>Opinionated</b> formatters (Prettier, Black, Ruff format, gofmt) have very few options on purpose: the point is to stop debating.</li><li>Run it on save in the editor, check it in CI (<code>prettier --check</code>, <code>ruff format --check</code>), and optionally on commit.</li><li>Settings live in the repo (<code>.prettierrc</code>, <code>pyproject.toml</code>, <code>.editorconfig</code>), so every editor produces the same output.</li></ul><p>Compare a pull request with and without a shared formatter in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Prettier parses the file into an AST, throws away the original layout completely, and prints the tree again using a layout algorithm (based on Wadler's "pretty printer"): it tries to fit a group on one line within the print width (80 by default); if it does not fit, it breaks the group onto several lines, outermost first. That is why the same code always formats the same way, whoever wrote it. Comments and blank lines between statements are the main things preserved from the original.</p><p>A formatter must prove it did not change meaning: Black compares the AST before and after formatting and refuses to write if they differ.</p>` },
    { heading: 'Worked example', html: `<pre><code>// before
const total=items.reduce((sum,item)=&gt;{return sum+item.price*item.qty},0)
export   function greet(name){ return "Hi "+name }

// after prettier (printWidth 80, singleQuote: true)
const total = items.reduce((sum, item) =&gt; {
  return sum + item.price * item.qty;
}, 0);
export function greet(name) {
  return 'Hi ' + name;
}</code></pre><pre><code># .git-blame-ignore-revs: hide the big "format everything" commit from git blame
3f9c2a1d0e  # Format codebase with Prettier</code></pre>` },
    { heading: 'In real tools', html: `<p>Prettier (JS, TS, CSS, HTML, JSON, Markdown, YAML, plus plugins), Biome (fast, Prettier-compatible), Black and Ruff format (Python), gofmt (built into Go), rustfmt, ktlint or ktfmt (Kotlin, Android), swift-format and SwiftFormat (Swift), dart format (Flutter), google-java-format. EditorConfig covers basics like indentation and line endings for any editor.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Format-on-save in only some editors, so files flip back and forth.</li><li>Mixing a formatter change with logic changes in one PR.</li><li>Linter style rules that conflict with the formatter.</li><li>Not ignoring generated files (formatting <code>dist/</code> or lockfiles).</li><li>Endless config tweaking, which defeats the purpose.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pick a formatter, accept its defaults (change at most one or two).</li><li>Format the whole repo in one commit; add it to <code>.git-blame-ignore-revs</code>.</li><li>Format on save, check in CI.</li><li>Use <code>eslint-config-prettier</code> to turn off conflicting lint rules.</li><li>Never discuss formatting in code review again.</li></ol>` }
  ],
  recap: [
    'Formatters rewrite layout into one canonical style, without changing behaviour.',
    'They parse to an AST and reprint, so the original layout does not matter.',
    'Opinionated tools have few options to end debates.',
    'Format on save; check in CI.',
    'Keep formatting out of the linter and out of review.'
  ],
  exercises: [
    {
      id: 'format-imports', title: 'Sort imports like a formatter plugin',
      instructions: '<p>Write <code>sortImports(lines)</code>. Each line is an import like <code>import x from \'react\';</code>. Order: package imports first (specifier not starting with <code>.</code>), then relative ones (starting with <code>.</code>); inside each group, alphabetical by specifier; remove exact duplicate lines; put one empty string <code>""</code> between the groups when both exist.</p>',
      starter: `function sortImports(lines) {

}

console.log(sortImports([
  "import { total } from './cart';",
  "import React from 'react';",
  "import axios from 'axios';",
  "import { api } from '../api';"
]));`,
      solution: `function sortImports(lines) {
  const spec = (l) => l.match(/from\\s+['"](.+)['"]/)[1];
  const uniq = [...new Set(lines)];
  const by = (a, b) => spec(a).localeCompare(spec(b));
  const pkgs = uniq.filter((l) => !spec(l).startsWith('.')).sort(by);
  const rel = uniq.filter((l) => spec(l).startsWith('.')).sort(by);
  return pkgs.length && rel.length ? [...pkgs, '', ...rel] : [...pkgs, ...rel];
}

console.log(sortImports([
  "import { total } from './cart';",
  "import React from 'react';",
  "import axios from 'axios';",
  "import { api } from '../api';"
]));`,
      tests: `
        test('groups', () => assertEqual(sortImports(["import { total } from './cart';", "import React from 'react';", "import axios from 'axios';", "import { api } from '../api';"]), ["import axios from 'axios';", "import React from 'react';", '', "import { api } from '../api';", "import { total } from './cart';"]));
        test('dupes', () => assertEqual(sortImports(["import a from 'a';", "import a from 'a';"]), ["import a from 'a';"]));
        test('only relative', () => assertEqual(sortImports(["import b from './b';", "import a from './a';"]), ["import a from './a';", "import b from './b';"]));
      `,
      hint: 'Extract the specifier with a regex, split into two groups, sort each.'
    },
    {
      kind: 'scenario', type: 'order', id: 'format-adopt', title: 'Adopt a formatter in an existing repo',
      instructions: '<p>Put the steps in order.</p>',
      items: ['Agree on the formatter and keep its defaults', 'Add the config file and editor settings to the repo', 'Format the whole codebase in one separate commit', 'Add that commit to .git-blame-ignore-revs', 'Add a format check to CI', 'Turn off conflicting lint rules'],
      hint: 'Decide, configure, reformat once, hide it from blame, enforce.'
    }
  ],
  quiz: [
    { q: 'A formatter changes:', options: ['Layout only, never behaviour', 'Variable names', 'Logic'], answer: 0, explain: 'Same AST before and after.' },
    { q: 'Why does Prettier give the same output whoever wrote the code?', options: ['It discards the original layout and reprints the AST', 'It uses AI', 'It reads git blame'], answer: 0, explain: 'Parse and reprint.' },
    { q: 'What hides a mass-formatting commit from git blame?', options: ['.git-blame-ignore-revs', '.gitignore', '.prettierignore'], answer: 0, explain: 'Blame skips those commits.' },
    { q: 'eslint-config-prettier:', options: ['Turns off lint rules that conflict with Prettier', 'Runs Prettier inside ESLint', 'Formats CSS'], answer: 0, explain: 'No more fights.' },
    { q: 'The Kotlin equivalent of Prettier is:', options: ['ktlint / ktfmt', 'Gradle', 'detekt only'], answer: 0, explain: 'Both format Kotlin.' }
  ],
  project: {
    id: 'format-project', title: 'End the style war', kind: 'decision',
    instructions: '<p>Your team spends a third of review comments on style. Write the proposal you will send to adopt formatters for the web (TypeScript), API (Python) and Android (Kotlin) parts of the repo.</p>',
    prompts: [{ label: 'Tools and settings per language.', rows: 4 }, { label: 'Rollout and enforcement.', rows: 4 }],
    checklist: ['One formatter per language with defaults.', 'Editor integration and shared config files.', 'One-time reformat commit, ignored in blame.', 'CI check per language.', 'Rule: no style comments in review.'],
    model: '<p>TypeScript: Prettier defaults (singleQuote only). Python: Ruff format. Kotlin: ktfmt (Google style) via Spotless in Gradle. Shared <code>.editorconfig</code>; <code>.vscode</code> and Android Studio settings for format on save. One reformat PR per area on a quiet day, commits listed in <code>.git-blame-ignore-revs</code>. CI: <code>prettier --check .</code>, <code>ruff format --check</code>, <code>./gradlew spotlessCheck</code>. Team agreement: style is the tool\'s job; reviewers do not comment on it.</p>',
    hint: 'Tool per language, reformat once, check in CI.'
  }
});

window.LESSONS.push({
  id: 'typecheck',
  title: 'Type checkers: tsc, mypy and Pyright',
  summary: 'Static type checking for dynamic languages: what tsc and mypy check, strictness settings, gradual typing, type definitions for libraries, and running checks in the editor and CI.',
  sections: [
    { heading: 'The problem', html: `<p>JavaScript and Python let you call <code>total(items)</code> with a string, read <code>user.adress</code> with a typo, or forget that a function can return <code>None</code>. You find out in production, at 2 a.m. Type checkers find these mistakes while you type, and make large codebases safe to change.</p>` },
    { heading: 'How it works', html: `<ul><li>You add <b>type annotations</b> (TypeScript: <code>function total(items: Item[]): number</code>; Python: <code>def total(items: list[Item]) -&gt; float:</code>). The checker <b>infers</b> most other types.</li><li>The checker reads all files, builds a model of types and reports mismatches. It does not run the code.</li><li><b>tsc</b> checks TypeScript (and JavaScript with JSDoc); <b>mypy</b> and <b>Pyright</b> (used by VS Code's Pylance) check Python.</li><li><b>Strictness</b> is configurable: <code>"strict": true</code> in tsconfig turns on null checks and bans implicit <code>any</code>; mypy has <code>--strict</code>.</li><li>Libraries provide types: TypeScript packages ship <code>.d.ts</code> files or use <code>@types/x</code>; Python packages include a <code>py.typed</code> marker or stubs (<code>types-requests</code>).</li></ul><p>Fix the errors in the widget one at a time and watch the checker\'s report shrink.</p>` },
    { heading: 'Under the hood', html: `<p>TypeScript's types are <b>erased</b>: they exist only at check time, so they cannot protect data arriving at run time (from an API or a form). That is why runtime validators (zod, Pydantic) exist alongside type checkers (Chapter 10). Python annotations are kept at run time but ignored by the interpreter; frameworks like FastAPI and Pydantic read them to validate data, which is why types matter more in Python web frameworks every year.</p><p><b>Gradual typing</b> means you can add types file by file: untyped code is <code>any</code> (TypeScript) or <code>Any</code> (Python) and is not checked. Compiled languages (Kotlin, Swift, Java, Dart) have the checker built into the compiler, so there is no separate tool.</p>` },
    { heading: 'Worked example', html: `<pre><code>// tsconfig.json
{ "compilerOptions": { "strict": true, "noEmit": true, "target": "es2022", "moduleResolution": "bundler" } }

$ npx tsc --noEmit
src/cart.ts:14:23 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
src/user.ts:8:15 - error TS18047: 'user' is possibly 'null'.

# Python
$ mypy --strict app/
app/orders.py:22: error: Item "None" of "Order | None" has no attribute "total"  [union-attr]</code></pre>` },
    { heading: 'In real tools', html: `<p>TypeScript (tsc, plus the faster native TypeScript 7 compiler written in Go), mypy, Pyright/Pylance, Pyre, and the new Rust-based checkers ty and Pyrefly. Flow (older, Meta). In CI: <code>tsc --noEmit</code>, <code>mypy</code>, <code>pyright</code>. Vite, esbuild and SWC skip type checking, so CI must run it (Lesson 5.2).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using <code>any</code> or <code># type: ignore</code> to silence every error.</li><li>Type assertions (<code>as User</code>) on data from an API that was never validated.</li><li>Leaving <code>strict</code> off forever.</li><li>Not running the checker in CI because "the editor shows errors".</li><li>Different TypeScript versions in the editor and CI.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Turn on strict mode for new code; tighten old code folder by folder.</li><li>Type the boundaries: function signatures, API responses (validated), component props.</li><li>Prefer <code>unknown</code> plus narrowing over <code>any</code>.</li><li>Run the checker in CI on every PR.</li><li>Validate runtime data at the edges with zod or Pydantic.</li></ol>` }
  ],
  recap: [
    'Type checkers find mismatches without running code.',
    'tsc for TypeScript; mypy and Pyright for Python.',
    'Strict mode adds null checks and bans implicit any.',
    'Types are erased (TS) or ignored by the interpreter (Python): validate runtime data.',
    'Run the checker in CI: fast bundlers skip it.'
  ],
  exercises: [
    {
      id: 'tc-call', title: 'Check a function call',
      instructions: '<p>Write <code>checkCall(params, args)</code>. <code>params</code> is like <code>[{ name: "price", type: "number" }, { name: "label", type: "string", optional: true }]</code>; <code>args</code> are real values. Use <code>typeof</code> (treat <code>null</code> as <code>"null"</code> and arrays as <code>"array"</code>). Return error strings: too few required args: <code>"Expected N arguments, but got M."</code> (N = required count, or <code>"N-K"</code> when optional params exist, K = total); too many: same message. Otherwise, for each wrong type: <code>"Argument of type \'X\' is not assignable to parameter of type \'Y\'."</code></p>',
      starter: `function checkCall(params, args) {

}

console.log(checkCall([{ name: 'price', type: 'number' }], ['12']));`,
      solution: `function checkCall(params, args) {
  const kind = (v) => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
  const req = params.filter((p) => !p.optional).length;
  if (args.length < req || args.length > params.length) {
    const n = req === params.length ? String(req) : req + '-' + params.length;
    return ['Expected ' + n + ' arguments, but got ' + args.length + '.'];
  }
  const errs = [];
  args.forEach((a, i) => {
    if (kind(a) !== params[i].type) errs.push("Argument of type '" + kind(a) + "' is not assignable to parameter of type '" + params[i].type + "'.");
  });
  return errs;
}

console.log(checkCall([{ name: 'price', type: 'number' }], ['12']));`,
      tests: `
        const P = [{ name: 'price', type: 'number' }, { name: 'label', type: 'string', optional: true }];
        test('wrong type', () => assertEqual(checkCall([{ name: 'price', type: 'number' }], ['12']), ["Argument of type 'string' is not assignable to parameter of type 'number'."]));
        test('ok with optional', () => assertEqual(checkCall(P, [5]), []));
        test('too many', () => assertEqual(checkCall(P, [5, 'a', true]), ['Expected 1-2 arguments, but got 3.']));
        test('too few', () => assertEqual(checkCall([{ name: 'a', type: 'number' }, { name: 'b', type: 'number' }], [1]), ['Expected 2 arguments, but got 1.']));
        test('null and array', () => assertEqual(checkCall([{ name: 'x', type: 'array' }], [null]), ["Argument of type 'null' is not assignable to parameter of type 'array'."]));
      `,
      hint: 'Check the count first, then each argument\'s kind.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'tc-api', title: 'Typed, but still crashed',
      instructions: '<p>You wrote <code>const user = (await res.json()) as User;</code> and TypeScript was happy. In production, <code>user.address.city</code> crashes because the API sometimes omits <code>address</code>. Why didn\'t the checker catch it?</p>',
      options: [
        { text: 'Types are erased; "as User" trusted unvalidated runtime data. Validate it (e.g. with zod) at the boundary.', why: 'Correct: the checker only knows what you told it.' },
        { text: 'TypeScript cannot check objects.', why: 'It can; you asserted the type.' },
        { text: 'Strict mode only works in Node.', why: 'Unrelated.' }
      ],
      answer: 0, hint: 'Where did the type come from?'
    }
  ],
  quiz: [
    { q: 'Does tsc type checking happen when Vite builds?', options: ['No, Vite strips types without checking', 'Yes, always', 'Only in dev'], answer: 0, explain: 'Run tsc --noEmit.' },
    { q: 'What does "strict": true add, for example?', options: ['Null checks and no implicit any', 'Faster builds', 'Minification'], answer: 0, explain: 'Catches more bugs.' },
    { q: 'Where do types for an untyped npm package usually come from?', options: ['@types/<package> (DefinitelyTyped)', 'Prettier', 'The lockfile'], answer: 0, explain: 'Or the package ships .d.ts.' },
    { q: 'Gradual typing means:', options: ['You can add types file by file', 'Types get slower', 'Only numbers are typed'], answer: 0, explain: 'Untyped code is Any.' },
    { q: 'Why do Python web frameworks care about annotations?', options: ['Pydantic and FastAPI read them at run time to validate data', 'Python requires them', 'For speed'], answer: 0, explain: 'Types become validation.' }
  ],
  project: {
    id: 'tc-project', title: 'Add type checking to a Python API', kind: 'decision',
    instructions: '<p>A 40,000-line Flask API has no annotations. Bugs often come from <code>None</code> values and wrong dict keys. Plan adding type checking.</p>',
    prompts: [{ label: 'Tool choice and configuration.', rows: 3 }, { label: 'Order of work and enforcement.', rows: 5 }],
    checklist: ['Chooses mypy or Pyright with a config.', 'Starts lenient globally, strict for new modules.', 'Types boundaries first (handlers, services, repositories).', 'Replaces loose dicts with dataclasses or Pydantic models.', 'CI runs the checker; strictness grows over time.'],
    model: '<p>Pyright (fast, matches the editor via Pylance) with <code>typeCheckingMode = "basic"</code> globally and <code>strict</code> for a new <code>app/domain</code> package. Add <code>py.typed</code>-aware stubs (types-requests). Order: service and repository signatures; replace order/user dicts with dataclasses; mark Optional returns, which surfaces the None bugs. CI runs pyright on every PR. Each month, flip one more folder to strict.</p>',
    hint: 'Boundaries first, then tighten.'
  }
});

window.LESSONS.push({
  id: 'hooks',
  title: 'Git hooks and quality gates: pre-commit, Husky and CI',
  summary: 'Running checks automatically at the right moment: Git hooks, Husky and lint-staged, the pre-commit framework, CI as the real gate, secret scanning, and keeping the feedback fast.',
  sections: [
    { heading: 'The problem', html: `<p>Everyone agrees to run lint, format and tests before pushing. Nobody remembers every time. CI catches it twenty minutes later, after a context switch. Or worse: a commit with an API key reaches GitHub. The answer is to run the right checks automatically, as early and as fast as possible, with CI as the final gate that nobody can skip.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Git hooks</b> are scripts Git runs at certain moments: <code>pre-commit</code> (before a commit is created), <code>commit-msg</code> (check the message), <code>pre-push</code>. If the script exits non-zero, Git stops.</li><li>Hooks live in <code>.git/hooks</code>, which is not committed, so teams use a manager: <b>Husky</b> (JavaScript), the <b>pre-commit</b> framework (Python and many languages), Lefthook (any language).</li><li><b>lint-staged</b> runs tools only on the files you are committing, so hooks stay fast.</li><li><b>CI</b> (GitHub Actions, GitLab CI) runs the full checks on every push and pull request. Branch protection makes them required. Hooks can be skipped (<code>--no-verify</code>); CI cannot.</li></ul><p>Follow a commit through the gates in the 3D lab, including what happens when someone skips the hook.</p>` },
    { heading: 'Under the hood', html: `<p>Husky sets Git's <code>core.hooksPath</code> to a committed folder (<code>.husky/</code>) during <code>npm install</code> (via the <code>prepare</code> script), so every clone gets the hooks. lint-staged reads the staged file list (<code>git diff --cached --name-only</code>), runs commands per glob pattern, and re-stages files that auto-fixers changed. The pre-commit framework installs each tool in an isolated environment pinned by version in <code>.pre-commit-config.yaml</code>, so hooks behave the same on every machine.</p><p>Good split: <b>pre-commit</b> = fast, file-local checks (format, lint, secret scan) in seconds; <b>pre-push</b> or CI = slower checks (type check, full tests, build). Secret scanners (gitleaks, detect-secrets, GitHub push protection) look for key-shaped strings before they leave your machine.</p>` },
    { heading: 'Worked example', html: `<pre><code>// package.json
"scripts": { "prepare": "husky" },
"lint-staged": {
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{css,md,json}": "prettier --write"
}

# .husky/pre-commit
npx lint-staged

# .pre-commit-config.yaml (Python side)
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.4.4
    hooks: [{ id: ruff, args: [--fix] }, { id: ruff-format }]
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.2
    hooks: [{ id: gitleaks }]</code></pre>` },
    { heading: 'In real tools', html: `<p>Husky + lint-staged (JS), pre-commit (Python and polyglot repos), Lefthook (fast, any language), commitlint in <code>commit-msg</code>. Mobile: Danger or fastlane lanes in CI, Gradle tasks (<code>ktlintCheck</code>, <code>detekt</code>) and SwiftLint build phases in Xcode. CI: GitHub Actions with required status checks; GitHub push protection blocks known secret formats at push time.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Slow hooks (full test suite on every commit), so people use <code>--no-verify</code>.</li><li>Relying on hooks alone, without CI enforcement.</li><li>Hooks that work only on one OS or need tools not installed.</li><li>Auto-fixing in a hook without re-staging the changes.</li><li>CI checks that are not required by branch protection.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep pre-commit under a few seconds: staged files only.</li><li>Put the same checks in CI and make them required.</li><li>Pin hook tool versions.</li><li>Scan for secrets before commit and at push.</li><li>Make the fast path the easy path: <code>npm run check</code> runs what CI runs.</li></ol>` }
  ],
  recap: [
    'Git hooks run scripts at commit and push time; non-zero exit stops Git.',
    'Husky, pre-commit and Lefthook share hooks through the repo.',
    'lint-staged checks only staged files, keeping hooks fast.',
    'Hooks can be skipped; required CI checks cannot.',
    'Secret scanning belongs before commit and at push.'
  ],
  exercises: [
    {
      id: 'hooks-staged', title: 'A tiny lint-staged',
      instructions: '<p>Write <code>matchGlob(pattern, file)</code> supporting <code>*</code> (any characters except <code>/</code>), <code>**/</code> (any folders, including none) and <code>{a,b}</code> alternatives. A pattern with no <code>/</code> matches the file\'s base name (like lint-staged). Then <code>commandsFor(config, staged)</code>: for each pattern in config order, if any staged file matches, add an entry <code>{ command, files }</code> for each of its commands (a string or array), with the matching files.</p>',
      starter: `function matchGlob(pattern, file) {

}
function commandsFor(config, staged) {

}

console.log(commandsFor({ '*.{ts,tsx}': ['eslint --fix', 'prettier --write'], '*.md': 'prettier --write' }, ['src/App.tsx', 'README.md', 'src/logo.png']));`,
      solution: `function matchGlob(pattern, file) {
  const target = pattern.includes('/') ? file : file.split('/').pop();
  let re = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (pattern.startsWith('**/', i)) { re += '(?:.*/)?'; i += 2; }
    else if (c === '*') re += '[^/]*';
    else if (c === '{') { const end = pattern.indexOf('}', i); re += '(?:' + pattern.slice(i + 1, end).split(',').map((s) => s.replace(/[.+^$()|[\\]\\\\]/g, '\\\\$&')).join('|') + ')'; i = end; }
    else re += c.replace(/[.+^$()|[\\]\\\\]/g, '\\\\$&');
  }
  return new RegExp('^' + re + '$').test(target);
}
function commandsFor(config, staged) {
  const out = [];
  for (const [pattern, cmds] of Object.entries(config)) {
    const files = staged.filter((f) => matchGlob(pattern, f));
    if (!files.length) continue;
    for (const command of [].concat(cmds)) out.push({ command, files });
  }
  return out;
}

console.log(commandsFor({ '*.{ts,tsx}': ['eslint --fix', 'prettier --write'], '*.md': 'prettier --write' }, ['src/App.tsx', 'README.md', 'src/logo.png']));`,
      tests: `
        test('alternatives', () => assertEqual(matchGlob('*.{ts,tsx}', 'src/App.tsx'), true));
        test('basename', () => assertEqual(matchGlob('*.md', 'docs/a.md'), true));
        test('star stops at slash', () => assertEqual(matchGlob('src/*.ts', 'src/a/b.ts'), false));
        test('double star', () => assertEqual(matchGlob('src/**/*.ts', 'src/a/b.ts'), true));
        test('double star none', () => assertEqual(matchGlob('src/**/*.ts', 'src/b.ts'), true));
        test('commands', () => assertEqual(commandsFor({ '*.{ts,tsx}': ['eslint --fix', 'prettier --write'], '*.md': 'prettier --write' }, ['src/App.tsx', 'README.md', 'src/logo.png']), [{ command: 'eslint --fix', files: ['src/App.tsx'] }, { command: 'prettier --write', files: ['src/App.tsx'] }, { command: 'prettier --write', files: ['README.md'] }]));
      `,
      hint: 'Turn the glob into a regular expression piece by piece.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'hooks-where', title: 'Which gate?',
      instructions: '<p>Where should each check run?</p>',
      buckets: ['pre-commit hook (seconds)', 'CI on every PR (minutes)'],
      items: [
        { text: 'Prettier on staged files', bucket: 'pre-commit hook (seconds)', why: 'Fast and file-local.' },
        { text: 'Secret scan of the staged diff', bucket: 'pre-commit hook (seconds)', why: 'Stop keys before they leave the laptop.' },
        { text: 'Full test suite (6 minutes)', bucket: 'CI on every PR (minutes)', why: 'Too slow for every commit.' },
        { text: 'Production build and bundle-size budget', bucket: 'CI on every PR (minutes)', why: 'Slow and project-wide.' },
        { text: 'ESLint --fix on staged files', bucket: 'pre-commit hook (seconds)', why: 'Quick with lint-staged.' },
        { text: 'End-to-end tests in three browsers', bucket: 'CI on every PR (minutes)', why: 'Needs real infrastructure.' }
      ],
      hint: 'Seconds and local vs minutes and whole-project. CI re-runs the fast ones too.'
    }
  ],
  quiz: [
    { q: 'A pre-commit hook exits with code 1. What happens?', options: ['The commit is not created', 'The commit is pushed', 'Nothing'], answer: 0, explain: 'Non-zero stops Git.' },
    { q: 'Why are hooks not enough on their own?', options: ['They can be skipped with --no-verify', 'They are slow', 'Git deletes them'], answer: 0, explain: 'CI is the enforced gate.' },
    { q: 'What does lint-staged do?', options: ['Runs tools only on staged files', 'Stages all files', 'Lints Git history'], answer: 0, explain: 'Keeps hooks fast.' },
    { q: 'How does Husky share hooks with the team?', options: ['Sets core.hooksPath to a committed .husky folder', 'Emails them', 'Copies them into node_modules'], answer: 0, explain: 'Installed via the prepare script.' },
    { q: 'Best place for a secret scanner?', options: ['Before commit and at push', 'Only after deploy', 'Nowhere'], answer: 0, explain: 'Early, before keys leave the laptop.' }
  ],
  project: {
    id: 'hooks-project', title: 'Design the quality gates', kind: 'decision',
    instructions: '<p>Design the hooks and CI checks for a repo with a TypeScript web app and a Python API. Developers complain hooks are slow; secrets leaked twice last year.</p>',
    prompts: [{ label: 'pre-commit and pre-push contents.', rows: 4 }, { label: 'CI jobs and branch protection.', rows: 4 }],
    checklist: ['Pre-commit under ~5 s: format, lint, secret scan on staged files.', 'commit-msg check if the team uses conventions.', 'CI runs lint, types, tests and build for both apps.', 'Required checks on main.', 'GitHub push protection on.'],
    model: '<p>Lefthook (one tool for both languages). pre-commit: lint-staged-style globs running Prettier + ESLint on <code>*.ts(x)</code>, Ruff fix + format on <code>*.py</code>, gitleaks on the staged diff. commit-msg: commitlint. pre-push: <code>tsc --noEmit</code> and mypy on changed packages. CI (parallel jobs): web lint/types/tests/build, API ruff/mypy/pytest, gitleaks on the full diff. All required on main. Push protection enabled; secrets in a manager.</p>',
    hint: 'Fast and local first, complete and enforced in CI.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which tool should report a React hook called inside an if?', options: ['A linter', 'A formatter', 'A bundler'], answer: 0, explain: 'rules-of-hooks.' },
  { q: 'Why does Prettier produce the same layout regardless of the original?', options: ['It reprints the syntax tree', 'It remembers authors', 'It uses fixed templates per file'], answer: 0, explain: 'Parse and reprint.' },
  { q: 'Your API data typed with "as User" crashes at run time. Why didn\'t tsc help?', options: ['Types are erased; the data was never validated', 'tsc was not installed', 'Strict mode was on'], answer: 0, explain: 'Validate boundaries.' },
  { q: 'Which gate cannot be skipped by a developer?', options: ['Required CI checks on a protected branch', 'pre-commit hook', 'Editor squiggles'], answer: 0, explain: '--no-verify skips hooks.' },
  { q: 'lint-staged runs tools on:', options: ['Only the files being committed', 'The whole repo', 'node_modules'], answer: 0, explain: 'Fast hooks.' }
);
