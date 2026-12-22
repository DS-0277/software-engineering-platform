// Frameworks, Libraries & Tools · Chapter 13 · Styling and UI libraries
window.LESSONS.push({
  id: 'tailwind',
  title: 'Utility-first CSS with Tailwind',
  summary: 'What utility classes are, how Tailwind scans your files and generates only the CSS you use, responsive and state variants, theming with CSS variables, and the trade-offs.',
  sections: [
    { heading: 'The problem', html: `<p>Hand-written CSS grows forever: nobody dares delete a class because something somewhere might use it, names like <code>.card-wrapper-inner-2</code> multiply, and the same padding and colours are typed in slightly different values. Utility-first CSS replaces custom class names with a fixed set of small, single-purpose classes taken from a design scale.</p>` },
    { heading: 'How it works', html: `<ul><li>Each class does one thing: <code>p-4</code> (padding 1rem), <code>text-center</code>, <code>bg-teal-700</code>, <code>rounded-xl</code>, <code>flex</code>, <code>gap-2</code>, <code>font-semibold</code>.</li><li><b>Variants</b> prefix a class with a condition: <code>hover:bg-teal-800</code>, <code>focus-visible:ring-2</code>, <code>md:flex</code> (at the md breakpoint and up), <code>dark:bg-stone-800</code>, <code>disabled:opacity-50</code>.</li><li>Arbitrary values when needed: <code>w-[37rem]</code>, <code>bg-[#b5562a]</code>.</li><li>Tailwind v4 is configured in CSS: <code>@import "tailwindcss";</code> and <code>@theme { --color-brand: #b5562a; }</code> creates <code>bg-brand</code>, <code>text-brand</code>...</li><li>Repetition is handled by <b>components</b> in your framework (a <code>&lt;Button&gt;</code>), not by new CSS classes; <code>@apply</code> exists but is used sparingly.</li><li>Tools: the Tailwind VS Code extension (autocomplete, hover previews), <code>prettier-plugin-tailwindcss</code> (sorts classes), <code>clsx</code>/<code>tailwind-merge</code> to combine classes.</li></ul><p>Try the class playground; the workflow shows how the build finds your classes.</p>` },
    { heading: 'Under the hood', html: `<p>Tailwind is a build tool. It scans your source files as plain text for anything that looks like a class name (it does not run your code), and for each candidate it knows (<code>p-4</code>, <code>md:flex</code>) it generates the CSS rule, wrapped in the right media query or pseudo-class. Only used classes are emitted, so the final CSS is usually 10–30 KB however large the app. Because scanning is textual, class names must appear whole in the source: <code>\`bg-\${color}-600\`</code> cannot be found. Values come from theme variables, so <code>p-4</code> is <code>padding: calc(var(--spacing) * 4)</code>.</p>` },
    { heading: 'Worked example', html: `<pre><code>/* app.css */
@import "tailwindcss";
@theme {
  --color-brand: #b5562a;
  --color-linen: #f4ead9;
  --font-display: "Inter", sans-serif;
}

// Button.tsx
const variants = {
  primary: 'bg-brand text-linen hover:bg-brand/90',
  ghost: 'bg-transparent text-brand hover:bg-brand/10'
};
export function Button({ variant = 'primary', className, ...props }) {
  return &lt;button className={twMerge('rounded-xl px-4 py-2 font-semibold focus-visible:ring-2 ring-brand/50 disabled:opacity-50',
    variants[variant], className)} {...props} /&gt;;
}

&lt;div className="grid gap-4 md:grid-cols-3"&gt;  {/* 1 column on phones, 3 from md */}
  &lt;Card className="p-6" /&gt; ...
&lt;/div&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Tailwind is the most used CSS framework in new React, Vue, Svelte and Next.js projects; shadcn/ui and Tailwind UI are built on it. Alternatives in the same spirit: UnoCSS (an on-demand atomic engine), and Panda CSS (typed atomic CSS-in-JS). Bootstrap is the classic component-class framework (<code>.btn .btn-primary</code>), still common in server-rendered apps.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Building class names dynamically so the scanner cannot see them.</li><li>Huge unreadable class strings repeated everywhere instead of extracting a component.</li><li>Conflicting classes (<code>p-2 p-4</code>) without <code>tailwind-merge</code>.</li><li>Ignoring the design scale and using arbitrary values everywhere.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Define brand colours, fonts and spacing in <code>@theme</code>.</li><li>Extract repeated patterns into components with variants.</li><li>Write full class names; map variants with objects.</li><li>Sort classes automatically with the Prettier plugin.</li></ol>` }
  ],
  recap: [
    'Utility classes each do one thing, from a design scale.',
    'Variants add conditions: hover:, md:, dark:, focus-visible:.',
    'Tailwind scans files as text and emits only used classes.',
    'Theme values are CSS variables defined in @theme.',
    'Reuse with components, not new CSS classes.'
  ],
  exercises: [
    {
      id: 'tw-engine', title: 'A tiny utility-class engine',
      instructions: '<p>Write <code>generate(source)</code>, a mini Tailwind. Scan <code>source</code> (any text) for tokens made of letters, digits, <code>-</code> and <code>:</code>. Supported utilities: <code>p-N</code> → <code>padding: Nrem/4</code> (e.g. <code>p-4</code> → <code>padding: 1rem</code>), <code>text-center</code> → <code>text-align: center</code>, <code>flex</code> → <code>display: flex</code>. Supported variants: <code>hover:</code> (adds <code>:hover</code>) and <code>md:</code> (wraps in <code>@media (min-width: 768px) { ... }</code>). Escape <code>:</code> in selectors as <code>\\:</code>. Return the rules, one per line, in order of first appearance, without duplicates; ignore unknown tokens.</p>',
      starter: `function generate(source) {
  return '';
}

console.log(generate('<div class="flex p-4 md:p-8 hover:text-center">'));
// .flex { display: flex }
// .p-4 { padding: 1rem }
// @media (min-width: 768px) { .md\\:p-8 { padding: 2rem } }
// .hover\\:text-center:hover { text-align: center }`,
      solution: `function generate(source) {
  const base = t => {
    let m;
    if ((m = /^p-(\\d+)$/.exec(t))) return 'padding: ' + Number(m[1]) / 4 + 'rem';
    if (t === 'text-center') return 'text-align: center';
    if (t === 'flex') return 'display: flex';
    return null;
  };
  const seen = new Set(), out = [];
  for (const tok of source.match(/[\\w:-]+/g) || []) {
    if (seen.has(tok)) continue;
    const parts = tok.split(':'), util = parts.pop(), decl = base(util);
    if (!decl || parts.some(v => v !== 'hover' && v !== 'md')) continue;
    seen.add(tok);
    let sel = '.' + tok.replace(/:/g, '\\\\:');
    if (parts.includes('hover')) sel += ':hover';
    let rule = sel + ' { ' + decl + ' }';
    if (parts.includes('md')) rule = '@media (min-width: 768px) { ' + rule + ' }';
    out.push(rule);
  }
  return out.join('\\n');
}

console.log(generate('<div class="flex p-4 md:p-8 hover:text-center">'));
// .flex { display: flex }
// .p-4 { padding: 1rem }
// @media (min-width: 768px) { .md\\:p-8 { padding: 2rem } }
// .hover\\:text-center:hover { text-align: center }`,
      tests: `
        test('basic', () => assertEqual(generate('flex p-4'), '.flex { display: flex }\\n.p-4 { padding: 1rem }'));
        test('variants', () => assertEqual(generate('md:p-8 hover:text-center'), '@media (min-width: 768px) { .md\\\\:p-8 { padding: 2rem } }\\n.hover\\\\:text-center:hover { text-align: center }'));
        test('only used, no duplicates, unknown ignored', () => assertEqual(generate('<p class="p-2 banana p-2 m-4">'), '.p-2 { padding: 0.5rem }'));
        test('dynamic names cannot be found', () => assertEqual(generate('const c = "p-" + size;'), ''));
      `,
      hint: 'Match tokens with /[\\w:-]+/g, split on ":", map the last part to a declaration, then add :hover or wrap in @media.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'tw-dynamic', title: 'The colour does not show',
      instructions: '<p>A badge uses <code>className={\`bg-\${status}-600\`}</code> where status is <code>green</code>, <code>amber</code> or <code>red</code>. In production the badges have no background. Why, and the fix?</p>',
      options: [
        { text: 'Tailwind scans source text and never sees the full class names; map statuses to full class strings in an object', why: 'e.g. { ok: "bg-green-600", warn: "bg-amber-600" }.' },
        { text: 'Tailwind does not support green', why: 'It does.' },
        { text: 'Add !important', why: 'The rule is not generated at all.' },
        { text: 'Use inline styles for all colours', why: 'Works but abandons the design system.' }
      ],
      answer: 0,
      hint: 'How does Tailwind find classes?'
    }
  ],
  quiz: [
    { q: 'md:flex means:', options: ['display: flex from the md breakpoint up', 'Only on medium screens', 'A medium flex gap'], answer: 0, explain: 'Mobile-first breakpoints.' },
    { q: 'Why is Tailwind\'s output CSS small?', options: ['It generates only classes found in your files', 'It compresses better', 'It uses inline styles'], answer: 0, explain: 'On-demand generation.' },
    { q: 'Tailwind v4 theme values are defined in:', options: ['@theme in CSS (as CSS variables)', 'A database', 'HTML attributes'], answer: 0, explain: 'tailwind.config.js was v3.' },
    { q: 'How do you reuse a repeated set of utilities?', options: ['Extract a component (or variant map)', 'Copy-paste', 'Create random class names'], answer: 0, explain: '@apply sparingly.' },
    { q: 'tailwind-merge solves:', options: ['Conflicting classes like p-2 p-4', 'Bundling', 'Fonts'], answer: 0, explain: 'Last one wins logically.' }
  ],
  project: {
    id: 'tw-project', title: 'Plan a Tailwind theme and button system',
    kind: 'decision',
    instructions: '<p>Your product has two brands (warm "Oak" and cool "Fjord"), light and dark modes, and buttons in three variants (primary, secondary, danger) and three sizes. Plan the @theme, how brands and dark mode switch, and the Button API.</p>',
    prompts: [{ label: 'Theme variables and switching.', rows: 5 }, { label: 'Button variants and sizes.', rows: 4 }],
    checklist: ['Semantic colour tokens (--color-primary, --color-surface) not raw names in components.', 'Brand and dark mode by swapping variables on a data attribute.', 'Variant + size maps with full class names.', 'Focus-visible ring and disabled styles.', 'tailwind-merge for overrides.'],
    model: '<p><code>@theme { --color-primary: var(--brand-primary); --color-surface: var(--brand-surface); }</code>; <code>[data-brand=oak] { --brand-primary: #b5562a; ... }</code>, <code>[data-brand=fjord] { ... }</code>, and dark overrides under <code>[data-theme=dark]</code>. Components use <code>bg-primary text-on-primary bg-surface</code> only. Button: <code>variants = { primary: \'bg-primary text-on-primary hover:bg-primary/90\', secondary: \'...\', danger: \'bg-danger ...\' }</code>, <code>sizes = { sm: \'h-8 px-3 text-sm\', md: \'h-10 px-4\', lg: \'h-12 px-6 text-lg\' }</code>, base <code>rounded-xl font-semibold focus-visible:ring-2 disabled:opacity-50</code>, combined with <code>twMerge</code> (or the <code>cva</code> library).</p>',
    hint: 'Semantic tokens + data attributes + variant maps.'
  }
});

window.LESSONS.push({
  id: 'cssscoping',
  title: 'CSS Modules, Sass and CSS-in-JS',
  summary: 'Three ways to keep styles organised and local: CSS Modules (hashed class names at build time), Sass (a CSS preprocessor), and CSS-in-JS (styled-components, Emotion, and zero-runtime options).',
  sections: [
    { heading: 'The problem', html: `<p>Two teams both write <code>.title { color: ... }</code>. Whichever stylesheet loads last wins, so the checkout title turns the blog title red. Global CSS has one namespace for the whole app; large apps need styles that belong to a component and cannot leak.</p>` },
    { heading: 'How it works', html: `<ul><li><b>CSS Modules</b>: name a file <code>Card.module.css</code>; importing it gives an object of class names (<code>styles.title</code>) which the build renames to unique hashes (<code>Card_title__x7Ab2</code>). Supported by Vite, Next.js and webpack out of the box.</li><li><b>Sass/SCSS</b>: a preprocessor adding variables, nesting, mixins, functions and partials (<code>@use</code>). It compiles to CSS; it does not scope styles by itself (combine with modules: <code>Card.module.scss</code>). Modern CSS now has native nesting and custom properties, so many projects need Sass less.</li><li><b>CSS-in-JS</b>: styles written in JavaScript next to the component. <i>Runtime</i> libraries (styled-components, Emotion) generate and inject CSS in the browser and allow props-based styles; <i>zero-runtime</i> ones (vanilla-extract, Linaria, Panda CSS, StyleX) extract static CSS at build time.</li><li>Framework built-ins: Vue <code>&lt;style scoped&gt;</code> and CSS modules, Svelte scoped styles, Angular view encapsulation (Chapters 10–12).</li></ul><p>See a style leak and the fixes in the 3D lab.</p>` },
    { heading: 'Under the hood', html: `<p>CSS Modules is a build transform: every class selector in the file is renamed to a hash derived from the file path and class name, and the import returns the mapping. <code>:global(.x)</code> opts out. Runtime CSS-in-JS serialises your style object or template, hashes it, inserts a <code>&lt;style&gt;</code> rule into the document (once per unique style) and returns the generated class; this costs JavaScript at runtime and complicates server rendering and React Server Components, which is why the ecosystem moved toward zero-runtime and utility approaches. Sass compiles <code>.scss</code> to plain CSS before anything else runs.</p>` },
    { heading: 'Worked example', html: `<pre><code>/* Card.module.scss */
@use '../tokens' as t;
.card { padding: t.$space-4; border-radius: 12px;
  &amp;:hover { box-shadow: t.$shadow-md; }
  .title { font-weight: 700; color: t.$ink; }   /* nested */
}

// Card.tsx
import styles from './Card.module.scss';
&lt;article className={styles.card}&gt;&lt;h3 className={styles.title}&gt;{title}&lt;/h3&gt;&lt;/article&gt;
// HTML: &lt;article class="Card_card__a91fQ"&gt;&lt;h3 class="Card_title__7Hk2x"&gt;

// styled-components (runtime CSS-in-JS)
const Title = styled.h3\`
  font-weight: 700;
  color: \${p =&gt; (p.$urgent ? '#c8372d' : '#2b2219')};
\`;
&lt;Title $urgent={order.late}&gt;Order #42&lt;/Title&gt;

// vanilla-extract (zero runtime, typed)
export const title = style({ fontWeight: 700, color: vars.color.ink });</code></pre>` },
    { heading: 'In real tools', html: `<p>CSS Modules are the default "local CSS" in Next.js and Vite projects. Sass is still widespread in Angular projects and older codebases (Bootstrap is written in Sass). styled-components and Emotion power MUI and many React apps from the late 2010s; Meta built StyleX for Facebook and Instagram. PostCSS runs plugins such as Autoprefixer on whatever CSS you produce.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using global class names in a modules file and expecting them to be scoped across files (only class selectors are hashed; element selectors like <code>h3 {}</code> stay global).</li><li>Deeply nested Sass that produces long, over-specific selectors.</li><li>Runtime CSS-in-JS in React Server Components (not supported) or in performance-critical lists.</li><li>Mixing four styling approaches in one codebase.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pick one primary approach per codebase (utilities, modules, or zero-runtime CSS-in-JS).</li><li>Keep design tokens as CSS custom properties so every approach can use them.</li><li>Nest at most two or three levels.</li><li>Prefer build-time over runtime style generation.</li></ol>` }
  ],
  recap: [
    'Global CSS has one namespace; large apps need local styles.',
    'CSS Modules hash class names at build time.',
    'Sass adds variables, nesting and mixins, then compiles to CSS.',
    'Runtime CSS-in-JS injects styles in the browser; zero-runtime extracts at build time.',
    'Choose one main approach and share tokens via CSS variables.'
  ],
  exercises: [
    {
      id: 'css-modules', title: 'Implement a CSS Modules transform',
      instructions: '<p>Write <code>cssModule(file, css)</code> returning <code>{ css, classes }</code>. Rename every class selector <code>.name</code> in <code>css</code> to <code>File_name__h</code> where <code>File</code> is the file name without directories and extension (<code>src/Card.module.css</code> → <code>Card</code>) and <code>h</code> is <code>hash(file + name)</code> (provided). Class names inside <code>:global(...)</code> stay unchanged (and the <code>:global( )</code> wrapper is removed). <code>classes</code> maps original names to new names.</p>',
      starter: `function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).slice(0, 5); }

function cssModule(file, css) {
  return { css, classes: {} };
}

console.log(cssModule('src/Card.module.css', '.card { padding: 1rem } .card:hover .title { color: red } :global(.dark) .card { background: #222 }'));`,
      solution: `function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).slice(0, 5); }

function cssModule(file, css) {
  const base = file.split('/').pop().split('.')[0];
  const classes = {};
  const globals = [];
  let out = css.replace(/:global\\(([^)]*)\\)/g, (_, inner) => { globals.push(inner); return '\\u0000' + (globals.length - 1) + '\\u0000'; });
  out = out.replace(/\\.([A-Za-z_][\\w-]*)/g, (m, name) => {
    if (!classes[name]) classes[name] = base + '_' + name + '__' + hash(file + name);
    return '.' + classes[name];
  });
  out = out.replace(/\\u0000(\\d+)\\u0000/g, (_, i) => globals[Number(i)]);
  return { css: out, classes };
}

console.log(cssModule('src/Card.module.css', '.card { padding: 1rem } .card:hover .title { color: red } :global(.dark) .card { background: #222 }'));`,
      tests: `
        const r = cssModule('src/Card.module.css', '.card { padding: 1rem } .card:hover .title { color: red }');
        test('mapping', () => { assertEqual(Object.keys(r.classes), ['card', 'title']); assertEqual(r.classes.card, 'Card_card__' + hash('src/Card.module.csscard')); });
        test('css rewritten', () => assertEqual(r.css, '.' + r.classes.card + ' { padding: 1rem } .' + r.classes.card + ':hover .' + r.classes.title + ' { color: red }'));
        test('same name, different file', () => assert(cssModule('src/Blog.module.css', '.title{}').classes.title !== r.classes.title));
        test(':global', () => { const g = cssModule('a/B.module.css', ':global(.dark) .x { color: #fff }'); assertEqual(g.css, '.dark .' + g.classes.x + ' { color: #fff }'); assertEqual(Object.keys(g.classes), ['x']); });
        test('numbers are not classes', () => assertEqual(cssModule('a/C.module.css', '.a { opacity: .5 }').css.includes('opacity: .5'), true));
      `,
      hint: 'Protect :global(...) parts first, rename /\\.([A-Za-z_][\\w-]*)/g (a class must start with a letter or _), then put the globals back.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'css-which', title: 'Which approach fits?',
      instructions: '<p>Pick the most fitting styling approach.</p>',
      buckets: ['CSS Modules', 'Sass', 'Runtime CSS-in-JS', 'Zero-runtime CSS-in-JS'],
      items: [
        { text: 'Local component styles in a Next.js app with plain CSS skills', bucket: 'CSS Modules', why: 'Built in, no runtime.' },
        { text: 'An Angular app with a big existing variables-and-mixins library', bucket: 'Sass', why: 'Preprocessor features.' },
        { text: 'Maintaining an existing MUI v5 app themed with Emotion', bucket: 'Runtime CSS-in-JS', why: 'Already the system in use.' },
        { text: 'A typed design system for a React Server Components app', bucket: 'Zero-runtime CSS-in-JS', why: 'vanilla-extract / StyleX / Panda.' }
      ],
      hint: 'Plain local CSS, preprocessing, browser-time JS, or build-time JS.'
    }
  ],
  quiz: [
    { q: 'What does CSS Modules do to .title?', options: ['Renames it to a unique hash per file', 'Inlines it', 'Deletes it'], answer: 0, explain: 'Card_title__x7Ab2.' },
    { q: 'Does Sass scope styles to components?', options: ['No, it compiles to normal global CSS', 'Yes, always', 'Only with nesting'], answer: 0, explain: 'Combine with modules for scoping.' },
    { q: 'A drawback of runtime CSS-in-JS is:', options: ['JavaScript cost and SSR/Server Components complexity', 'No dynamic styles', 'No TypeScript'], answer: 0, explain: 'Styles generated in the browser.' },
    { q: 'Zero-runtime CSS-in-JS means:', options: ['Styles are extracted to CSS at build time', 'There are no styles', 'Styles run on the server only'], answer: 0, explain: 'vanilla-extract, StyleX, Panda.' },
    { q: 'How should design tokens be shared across approaches?', options: ['CSS custom properties', 'Copy values', 'Screenshots'], answer: 0, explain: 'Every approach can read var(--x).' }
  ],
  project: {
    id: 'css-project', title: 'Untangle a CSS mess',
    kind: 'decision',
    instructions: '<p>A React app has: one 9,000-line global <code>styles.scss</code>, some components using styled-components, some using inline styles, and Tailwind added last year for new screens. Bugs: styles leak between pages, the dark mode is inconsistent, the CSS bundle is 600 KB. Plan the clean-up.</p>',
    prompts: [{ label: 'Target approach and why.', rows: 3 }, { label: 'Migration steps.', rows: 5 }],
    checklist: ['One target approach (e.g. Tailwind + CSS Modules for edge cases).', 'Tokens extracted to CSS variables first (fixes dark mode).', 'Migrate component by component; delete dead global CSS with coverage tools.', 'Lint rule against new styled-components/inline styles.', 'Measure bundle size before/after.'],
    model: '<p>Target: Tailwind for components (already used for new screens) with CSS Modules for rare complex cases; tokens as CSS variables in <code>@theme</code> with light/dark values. Steps: (1) extract colours/spacing from Sass and styled-components themes into CSS variables, switch dark mode to variables; (2) freeze the global file and add a lint rule blocking new styled-components and inline styles; (3) migrate pages starting with the most changed ones, deleting their global selectors (verify with Chrome Coverage and visual regression tests); (4) remove styled-components when unused. Track CSS size per release.</p>',
    hint: 'Tokens first, then component-by-component migration with guard rails.'
  }
});

window.LESSONS.push({
  id: 'uilibs',
  title: 'UI component libraries: styled, headless and copy-in',
  summary: 'Styled libraries (MUI, Vuetify, Angular Material, Chakra), headless libraries (Radix, React Aria, Headless UI, Reka UI), copy-in collections like shadcn/ui, and how to choose.',
  sections: [
    { heading: 'The problem', html: `<p>A combobox, date picker, dialog or data table looks simple but takes weeks to build properly: keyboard navigation, focus management, screen reader announcements, positioning near screen edges, mobile touch, right-to-left languages. UI libraries give you that work; they differ in how much they also decide your look.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Styled libraries</b> ship behaviour and a visual design: MUI (Material Design, React), Ant Design, Chakra UI, Mantine; Vuetify, PrimeVue (Vue); Angular Material, PrimeNG (Angular). Fast to start; theming customises colours and shapes, but deep visual changes fight the library.</li><li><b>Headless libraries</b> ship behaviour and accessibility only; you supply all styles: Radix UI, React Aria (Adobe), Headless UI (Tailwind Labs), Ark UI, Reka UI (Vue), Angular CDK, Bits UI (Svelte).</li><li><b>Copy-in collections</b>: shadcn/ui copies component source (Radix + Tailwind) into your repo with a CLI (<code>npx shadcn add dialog</code>); you own and edit the code.</li><li><b>Specialised</b>: data grids (AG Grid, TanStack Table), charts, date pickers, rich text editors.</li></ul><p>The widget shows the same tabs component as raw headless behaviour and with two different skins.</p>` },
    { heading: 'Under the hood', html: `<p>A headless component manages state (which tab is selected), keyboard handling (arrow keys, Home/End), focus (roving <code>tabindex</code>) and ARIA wiring (<code>role="tablist"</code>, <code>aria-selected</code>, <code>aria-controls</code>), following the WAI-ARIA Authoring Practices patterns. It exposes either unstyled components with <code>data-state</code> attributes for styling (<code>[data-state=active]</code>) or hooks returning props to spread on your elements. Styled libraries add a theme object or CSS variables and their own CSS on top of the same kind of logic.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Radix (headless) + Tailwind styles
import * as Tabs from '@radix-ui/react-tabs';
&lt;Tabs.Root defaultValue="details"&gt;
  &lt;Tabs.List className="flex gap-2 border-b"&gt;
    &lt;Tabs.Trigger value="details" className="px-3 py-2 data-[state=active]:border-b-2 border-brand"&gt;Details&lt;/Tabs.Trigger&gt;
    &lt;Tabs.Trigger value="reviews" className="..."&gt;Reviews&lt;/Tabs.Trigger&gt;
  &lt;/Tabs.List&gt;
  &lt;Tabs.Content value="details"&gt;...&lt;/Tabs.Content&gt;
&lt;/Tabs.Root&gt;

// MUI (styled)
&lt;Tabs value={tab} onChange={(_, v) =&gt; setTab(v)}&gt;&lt;Tab label="Details" /&gt;&lt;Tab label="Reviews" /&gt;&lt;/Tabs&gt;

// shadcn/ui
$ npx shadcn@latest add tabs     # writes components/ui/tabs.tsx into your repo</code></pre>` },
    { heading: 'In real tools', html: `<p>shadcn/ui became a default for new React + Tailwind projects; MUI remains the most downloaded React UI library; enterprises often build internal design systems on headless libraries (Radix, React Aria, Angular CDK). Storybook documents components; Chromatic or Playwright screenshots catch visual regressions.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Picking a styled library and then overriding most of its styles.</li><li>Building complex widgets (combobox, date picker) from scratch and missing accessibility.</li><li>Mixing two styled libraries with clashing themes.</li><li>Not pinning or reviewing copied-in components (you own their bugs and updates now).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Styled library when speed matters and its look is acceptable (admin tools).</li><li>Headless or copy-in when you have your own design.</li><li>Never hand-roll complex accessible widgets without a strong reason.</li><li>Wrap third-party components in your own thin components so they can be replaced.</li></ol>` }
  ],
  recap: [
    'Styled libraries give behaviour plus a look; headless give behaviour only.',
    'shadcn/ui copies component source into your repo.',
    'Headless parts follow WAI-ARIA patterns and expose state for styling.',
    'Pick by how custom your design is and how fast you must ship.',
    'Wrap third-party components so they can be replaced.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'ui-tabs', title: 'Build accessible headless tabs',
      instructions: '<p>Write <code>tabs(root)</code> that makes this markup an accessible tabs widget (the work a headless library does): the container gets <code>role="tablist"</code>; each button gets <code>role="tab"</code>, an <code>id</code>, <code>aria-controls</code> its panel\'s id, <code>aria-selected</code> and <code>tabindex</code> (<code>0</code> for the selected tab, <code>-1</code> for others: roving tabindex); each panel gets <code>role="tabpanel"</code>, <code>aria-labelledby</code> and <code>hidden</code> unless selected. Clicking selects; <code>ArrowRight</code>/<code>ArrowLeft</code> on a tab move selection and focus (wrapping). Also set <code>data-state="active"|"inactive"</code> on tabs for styling.</p>',
      html: '<div class="tabs"><div class="list"><button>Details</button><button>Reviews</button><button>Shipping</button></div><section>Handmade oak bowl.</section><section>4.8 stars</section><section>Ships in 2 days</section></div>',
      starter: `function tabs(root) {
  const buttons = [...root.querySelectorAll('.list button')];
  const panels = [...root.querySelectorAll('section')];
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    panels.forEach((p, j) => (p.style.display = i === j ? '' : 'none'));
  }));
}

window.widget = tabs(document.querySelector('.tabs'));`,
      solution: `function tabs(root) {
  const list = root.querySelector('.list');
  const buttons = [...list.querySelectorAll('button')];
  const panels = [...root.querySelectorAll('section')];
  list.setAttribute('role', 'tablist');
  buttons.forEach((b, i) => {
    b.setAttribute('role', 'tab');
    b.id = 'tab-' + i;
    b.setAttribute('aria-controls', 'panel-' + i);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].id = 'panel-' + i;
    panels[i].setAttribute('aria-labelledby', 'tab-' + i);
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') select((i + 1) % buttons.length, true);
      if (e.key === 'ArrowLeft') select((i - 1 + buttons.length) % buttons.length, true);
    });
  });
  function select(i, focus) {
    buttons.forEach((b, j) => {
      const on = i === j;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      b.dataset.state = on ? 'active' : 'inactive';
      panels[j].hidden = !on;
    });
    if (focus) buttons[i].focus();
  }
  select(0);
  return { select };
}

window.widget = tabs(document.querySelector('.tabs'));`,
      tests: `
        const tabsEl = [...doc.querySelectorAll('[role=tab]')], panels = [...doc.querySelectorAll('section')];
        const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
        test('roles and wiring', () => { assertEqual(doc.querySelector('.list').getAttribute('role'), 'tablist'); assertEqual(tabsEl.length, 3); assertEqual(doc.getElementById(tabsEl[1].getAttribute('aria-controls')), panels[1]); assertEqual(panels[1].getAttribute('aria-labelledby'), tabsEl[1].id); });
        test('initial state', () => { assertEqual(tabsEl.map(t => t.getAttribute('aria-selected')), ['true', 'false', 'false']); assertEqual(tabsEl.map(t => t.tabIndex), [0, -1, -1]); assertEqual(panels.map(p => p.hidden), [false, true, true]); assertEqual(tabsEl[0].dataset.state, 'active'); });
        test('click', () => { tabsEl[2].click(); assertEqual(panels.map(p => p.hidden), [true, true, false]); assertEqual(tabsEl[2].getAttribute('aria-selected'), 'true'); });
        test('arrow keys wrap', () => { key(tabsEl[2], 'ArrowRight'); assertEqual(tabsEl[0].getAttribute('aria-selected'), 'true'); key(tabsEl[0], 'ArrowLeft'); assertEqual(tabsEl[2].getAttribute('aria-selected'), 'true'); assertEqual(tabsEl.map(t => t.tabIndex), [-1, -1, 0]); });
      `,
      hint: 'One select(i) function sets aria-selected, tabIndex, data-state and hidden for every tab/panel; call it on click and on arrow keys.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ui-pick', title: 'A branded consumer app',
      instructions: '<p>A design agency delivers a very distinctive visual design for a consumer React app (custom shapes, motion, typography). The team must ship in three months with excellent accessibility. Which UI approach?</p>',
      options: [
        { text: 'Headless components (Radix/React Aria, or shadcn/ui as a starting point) styled to the design', why: 'Accessible behaviour without fighting a built-in look.' },
        { text: 'MUI with heavy overrides', why: 'Material Design defaults fight a distinctive design.' },
        { text: 'Build every component from scratch', why: 'Too slow and risky for accessibility.' },
        { text: 'Bootstrap', why: 'Also an opinionated look.' }
      ],
      answer: 0,
      hint: 'Behaviour from a library, look from the agency.'
    }
  ],
  quiz: [
    { q: 'A headless UI library provides:', options: ['Behaviour and accessibility without styles', 'Only styles', 'A backend'], answer: 0, explain: 'You bring the look.' },
    { q: 'shadcn/ui differs from MUI because:', options: ['It copies component source into your repo', 'It is a CSS framework', 'It is only for Vue'], answer: 0, explain: 'You own the code.' },
    { q: 'Roving tabindex means:', options: ['Only the active item is tabbable; arrows move between items', 'Every item has tabindex 0', 'Tab is disabled'], answer: 0, explain: 'WAI-ARIA pattern.' },
    { q: 'The official Angular component library is:', options: ['Angular Material (with the CDK)', 'Vuetify', 'Chakra'], answer: 0, explain: 'CDK is the headless part.' },
    { q: 'Why wrap third-party components in your own components?', options: ['So you can change or replace the library in one place', 'For speed', 'It is required'], answer: 0, explain: 'Thin adapters.' }
  ],
  project: {
    id: 'ui-project', title: 'Choose UI libraries for two products',
    kind: 'decision',
    instructions: '<p>Choose the UI approach for (A) an internal admin tool for 30 staff with tables, filters and forms, built by two backend-leaning developers in Vue; (B) a public React booking app with a strong brand and a data-heavy calendar view.</p>',
    prompts: [{ label: 'Product A.', rows: 3 }, { label: 'Product B.', rows: 4 }],
    checklist: ['A: styled library (Vuetify/PrimeVue/Element Plus) for speed.', 'A: built-in data table and form validation.', 'B: headless/shadcn styled to the brand.', 'B: a specialised calendar/scheduler component evaluated separately.', 'Accessibility checks for both.'],
    model: '<p><b>A:</b> PrimeVue or Vuetify: complete data tables with sorting/filtering, form components and a decent default theme; two backend developers can ship without a designer. <b>B:</b> shadcn/ui (Radix + Tailwind) themed to the brand for dialogs, menus and forms; a specialised scheduler (e.g. a commercial calendar component or FullCalendar) wrapped in a <code>&lt;BookingCalendar&gt;</code> adapter. Both: axe checks in CI and keyboard testing.</p>',
    hint: 'Speed and defaults for internal; control of the look for the brand.'
  }
});

window.LESSONS.push({
  id: 'a11yanim',
  title: 'Accessibility, design tokens and animation',
  summary: 'Building interfaces everyone can use (semantics, keyboard, focus, labels, contrast), design tokens shared across platforms, theming with CSS variables, and animation libraries used responsibly.',
  sections: [
    { heading: 'The problem', html: `<p>About one in six people lives with a disability. A div that looks like a button but cannot be reached with the keyboard, grey text on a beige background, a modal that traps nobody and a parallax effect that makes people dizzy all exclude real users, and in many countries break the law (the European Accessibility Act applies from June 2025). Frameworks make it easy to build beautiful things that are unusable; tools help you catch it.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Semantics first</b>: use <code>&lt;button&gt;</code>, <code>&lt;a href&gt;</code>, <code>&lt;label&gt;</code>, headings in order, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>. ARIA only fills gaps ("no ARIA is better than bad ARIA").</li><li><b>Keyboard and focus</b>: everything usable with Tab/Enter/Space/arrows; visible <code>:focus-visible</code> styles; focus moved into dialogs and back.</li><li><b>Contrast</b>: WCAG AA needs 4.5:1 for normal text and 3:1 for large text and UI parts.</li><li><b>Design tokens</b>: named design decisions (<code>color.text.primary</code>, <code>space.4</code>, <code>radius.md</code>) stored once (e.g. in JSON) and turned into CSS variables, Swift and Kotlin values with tools like Style Dictionary. Themes swap token values.</li><li><b>Animation</b>: CSS transitions/animations for simple cases; Motion (Framer Motion), GSAP, Vue/Svelte transitions and Angular animations for complex ones; the View Transitions API for page changes. Respect <code>prefers-reduced-motion</code>.</li><li><b>Testing tools</b>: axe DevTools, Lighthouse, eslint-plugin-jsx-a11y, Playwright with @axe-core, and real screen readers (VoiceOver, NVDA).</li></ul><p>Check contrast, switch themes and toggle reduced motion in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Browsers build an <b>accessibility tree</b> from the DOM: each node has a role, an accessible name (from content, <code>&lt;label&gt;</code>, <code>aria-label</code> or <code>aria-labelledby</code>) and states (expanded, selected, disabled). Screen readers and voice control read that tree, not the pixels. Contrast ratio is computed from relative luminance: <code>(L1 + 0.05) / (L2 + 0.05)</code>, where each colour channel is linearised from sRGB. CSS custom properties cascade and can be changed at runtime, which is why tokens-as-variables make theme switching instant without rebuilding CSS.</p>` },
    { heading: 'Worked example', html: `<pre><code>/* tokens.json → (Style Dictionary) → tokens.css */
:root { --color-bg: #f4ead9; --color-text: #2b2219; --color-accent: #b5562a; --radius-md: 12px; --motion-fast: 150ms; }
[data-theme="dark"] { --color-bg: #2b2219; --color-text: #f4ead9; --color-accent: #e08a5a; }

.button { background: var(--color-accent); color: var(--color-bg); border-radius: var(--radius-md);
          transition: transform var(--motion-fast); }
.button:hover { transform: translateY(-1px); }
.button:focus-visible { outline: 3px solid var(--color-text); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; animation: none !important; } }

&lt;!-- semantics over ARIA --&gt;
&lt;label for="email"&gt;Email&lt;/label&gt; &lt;input id="email" type="email" autocomplete="email" aria-describedby="email-hint"&gt;
&lt;p id="email-hint"&gt;We never share it.&lt;/p&gt;
&lt;button aria-expanded="false" aria-controls="menu"&gt;Menu&lt;/button&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Lighthouse (in Chrome DevTools) and axe give automated checks (they catch roughly a third of issues; manual keyboard and screen reader testing finds the rest). Figma variables and Tokens Studio export design tokens; Style Dictionary transforms them for web, iOS and Android. Motion (formerly Framer Motion) and GSAP are the most used animation libraries; Lottie plays designer-made animations.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>&lt;div onClick&gt;</code> instead of <code>&lt;button&gt;</code>.</li><li><code>outline: none</code> with no focus replacement.</li><li>Placeholder text used as the only label.</li><li>Colour as the only signal (red/green states).</li><li>Animations that cannot be turned off; animating layout properties (width, top) instead of transform/opacity.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Semantic HTML first, ARIA only where needed.</li><li>Check contrast and keyboard paths for every component.</li><li>Keep tokens in one source and generate platform files.</li><li>Animate transform and opacity; honour reduced motion.</li><li>Automate axe checks in CI and test with a screen reader before release.</li></ol>` }
  ],
  recap: [
    'Semantic HTML builds a correct accessibility tree.',
    'Keyboard, visible focus and labels are non-negotiable.',
    'AA contrast: 4.5:1 for text, 3:1 for large text and UI.',
    'Design tokens store decisions once and theme via CSS variables.',
    'Animate responsibly and respect prefers-reduced-motion.'
  ],
  exercises: [
    {
      id: 'a11y-contrast', title: 'A WCAG contrast checker',
      instructions: '<p>Write <code>contrast(hex1, hex2)</code> returning the WCAG contrast ratio rounded to 2 decimals, and <code>passesAA(hex1, hex2, large = false)</code> (4.5 for normal text, 3 for large). Relative luminance: for each channel <code>c = value / 255</code>, linearise with <code>c &lt;= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4</code>, then <code>L = 0.2126 R + 0.7152 G + 0.0722 B</code>. Ratio = <code>(lighter + 0.05) / (darker + 0.05)</code>. Accept <code>#rgb</code> and <code>#rrggbb</code>.</p>',
      starter: `function contrast(a, b) {
  return 1;
}
function passesAA(a, b, large = false) {
  return false;
}

console.log(contrast('#000', '#fff'));          // 21
console.log(contrast('#b5562a', '#f4ead9'));    // 4.07 (fails AA for small text!)
console.log(passesAA('#2b2219', '#f4ead9'));    // true`,
      solution: `function luminance(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
}
function passesAA(a, b, large = false) {
  return contrast(a, b) >= (large ? 3 : 4.5);
}

console.log(contrast('#000', '#fff'));          // 21
console.log(contrast('#b5562a', '#f4ead9'));    // 4.07 (fails AA for small text!)
console.log(passesAA('#2b2219', '#f4ead9'));    // true`,
      tests: `
        test('black on white', () => assertEqual(contrast('#000', '#ffffff'), 21));
        test('order does not matter', () => assertEqual(contrast('#ffffff', '#000000'), 21));
        test('same colour', () => assertEqual(contrast('#777', '#777'), 1));
        test('known pair', () => assertEqual(contrast('#767676', '#ffffff'), 4.54));
        test('AA thresholds', () => { assertEqual(passesAA('#767676', '#fff'), true); assertEqual(passesAA('#999', '#fff'), false); assertEqual(passesAA('#999', '#fff', true), false); assertEqual(passesAA('#888', '#fff', true), true); });
      `,
      hint: 'Expand #rgb, parse pairs of hex digits, linearise, weight, then (lighter + 0.05) / (darker + 0.05).'
    },
    {
      kind: 'scenario', type: 'sort', id: 'a11y-fix', title: 'Fix it the right way',
      instructions: '<p>Match each problem with the best fix.</p>',
      buckets: ['Use semantic HTML', 'Add a visible focus style', 'Respect reduced motion', 'Add a text alternative or label'],
      items: [
        { text: '<div class="btn" onclick="save()">Save</div>', bucket: 'Use semantic HTML', why: 'A <button> is focusable and keyboard-operable.' },
        { text: 'Designers removed outlines with outline: none', bucket: 'Add a visible focus style', why: ':focus-visible styles.' },
        { text: 'A hero section zooms and spins on scroll', bucket: 'Respect reduced motion', why: 'prefers-reduced-motion: reduce.' },
        { text: 'An icon-only "trash" button', bucket: 'Add a text alternative or label', why: 'aria-label="Delete item".' },
        { text: 'An input whose only label is its placeholder', bucket: 'Add a text alternative or label', why: 'Use a <label>.' }
      ],
      hint: 'Semantics, focus, motion, or names.'
    }
  ],
  quiz: [
    { q: 'WCAG AA contrast for normal text is at least:', options: ['4.5:1', '2:1', '10:1'], answer: 0, explain: '3:1 for large text.' },
    { q: 'The first rule of ARIA is:', options: ['Prefer native HTML elements', 'Add ARIA everywhere', 'Use role="button" on divs'], answer: 0, explain: 'No ARIA is better than bad ARIA.' },
    { q: 'Design tokens are:', options: ['Named design decisions stored once and generated for each platform', 'Auth tokens', 'CSS classes'], answer: 0, explain: 'Style Dictionary, Figma variables.' },
    { q: 'Which properties animate smoothly and cheaply?', options: ['transform and opacity', 'width and top', 'margin'], answer: 0, explain: 'No layout recalculation.' },
    { q: 'Automated tools like axe catch:', options: ['Some issues; manual keyboard and screen reader tests are still needed', 'All issues', 'None'], answer: 0, explain: 'Roughly a third.' }
  ],
  project: {
    id: 'a11y-project', title: 'An accessibility and tokens plan',
    kind: 'decision',
    instructions: '<p>A government benefits portal (web plus iOS and Android apps) must meet WCAG 2.2 AA, support a high-contrast theme and dark mode, and keep the three platforms visually consistent. Plan tokens, theming, testing and animation rules.</p>',
    prompts: [{ label: 'Tokens and themes.', rows: 4 }, { label: 'Testing and process.', rows: 4 }],
    checklist: ['One token source (JSON) → CSS, Swift, Kotlin via Style Dictionary.', 'Semantic tokens with light, dark and high-contrast values verified ≥ AA.', 'axe in CI, lint rules, manual screen reader passes per release.', 'Reduced motion honoured on all platforms.', 'Accessibility acceptance criteria in every story.'],
    model: '<p>Tokens in a repo as JSON (primitive → semantic: <code>color.text.primary</code>), Style Dictionary builds <code>tokens.css</code>, Swift and Kotlin files; themes = token sets (light, dark, high-contrast) with contrast checked in CI. Components only use semantic tokens. Testing: eslint-plugin-jsx-a11y, axe in Playwright on every page, keyboard walkthrough in PR review, VoiceOver/TalkBack/NVDA pass before release, audits twice a year with disabled users. Motion: transform/opacity only, under 300 ms, disabled with reduced motion (web media query, iOS UIAccessibility, Android animator scale).</p>',
    hint: 'One source of truth, checked automatically and by people.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Tailwind generates CSS for:', options: ['Only the classes it finds in your source files', 'Every possible class', 'Inline styles'], answer: 0, explain: 'On-demand.' },
  { q: 'CSS Modules prevent leaks by:', options: ['Hashing class names per file', 'Using Shadow DOM', 'Removing CSS'], answer: 0, explain: 'Build-time renaming.' },
  { q: 'A headless UI library gives you:', options: ['Accessible behaviour without styling', 'A full theme', 'A CSS reset'], answer: 0, explain: 'Radix, React Aria, Headless UI.' },
  { q: 'WCAG AA requires normal text contrast of:', options: ['4.5:1', '1.5:1', '7:1 always'], answer: 0, explain: '7:1 is AAA.' },
  { q: 'Users who set prefers-reduced-motion should get:', options: ['Minimal or no animation', 'Faster animations', 'More parallax'], answer: 0, explain: 'Respect the setting.' }
);
