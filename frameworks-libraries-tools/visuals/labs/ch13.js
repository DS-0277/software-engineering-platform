// Chapter 13 · labs: a CSS leak and its fixes in 3D, Tailwind's build as a workflow, and a picture of the styling toolbox
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'uilibs', file: 'ch13-ui-libraries.jpg', title: 'Styled, headless and copy-in component libraries',
    alt: 'A warm wooden furniture shop with three labelled sections. On the left, "STYLED LIBRARIES": fully finished, painted furniture sets with brand tags MUI, Vuetify and Angular Material, all in one matching style. In the middle, "HEADLESS": unpainted but perfectly jointed frames with moving hinges, drawers and locks labelled keyboard, focus and ARIA, tags Radix, React Aria and Headless UI, and a painter applying the shop\'s own colours. On the right, "COPY-IN (shadcn/ui)": flat-pack kits being carried into the customer\'s own workshop with a label "you own the code". Above, a banner reads "Behaviour + accessibility always included". A small corner shows a contrast meter reading 4.5:1 next to a sign "prefers-reduced-motion".',
    caption: 'Styled libraries give you the behaviour and a look; headless libraries give you the behaviour and let you paint; copy-in kits put the source in your repo. All three should save you from re-building accessible widgets by hand.' });

  /* --------------------------------------------------------------- 3D: the style leak */
  FW3D.labs.push({
    id: 'style-leak', lesson: 'cssscoping', kicker: '3D lab · why did the blog title turn red?', title: 'Two teams, one global namespace',
    brief: 'The Checkout team and the Blog team both wrote a .title rule. Follow the browser\'s cascade with global CSS, then with CSS Modules and with scoped component styles.',
    stats: ['Scenario', 'Rules matching .title', 'Blog title colour'],
    stations: [
      { id: 'checkout', name: 'checkout.css', sub: '.title { color: red }', color: C.rose, model: 'book', x: -10, z: -3.5 },
      { id: 'blog', name: 'blog.css', sub: '.title { color: ink }', color: C.lake, model: 'book', x: -10, z: 3.5 },
      { id: 'bundle', name: 'CSS BUNDLE', sub: 'load order', color: C.mustard, model: 'stack', x: -4, z: 0 },
      { id: 'cascade', name: 'CASCADE', sub: 'specificity, then order', color: C.plum, model: 'scale', x: 2, z: 0 },
      { id: 'page', name: 'BLOG PAGE', sub: '<h1 class=…>', color: C.persimmon, model: 'monitor', x: 8, z: 0 },
      { id: 'build', name: 'BUILD TOOL', sub: 'CSS Modules', color: C.teal, model: 'press', x: -4, z: -6 }
    ],
    tracks: [['checkout', 'bundle'], ['blog', 'bundle'], ['bundle', 'cascade'], ['cascade', 'page'], ['checkout', 'build'], ['build', 'bundle']],
    code: [
      { f: 'checkout.css · blog.css · Blog.jsx' },
      { id: 'g1', t: '.title { color: #c8372d; font-size: 28px }      /* checkout.css (loaded last) */' },
      { id: 'g2', t: '.title { color: #2b2219 }                        /* blog.css */' },
      { id: 'm1', t: 'import s from \'./Checkout.module.css\'  →  .Checkout_title__x7Ab2 { color: #c8372d }' },
      { id: 'm2', t: 'import s from \'./Blog.module.css\'      →  .Blog_title__Q2c9d { color: #2b2219 }' },
      { id: 'm3', t: '<h1 className={s.title}>   →   <h1 class="Blog_title__Q2c9d">' }
    ],
    scenarios: [
      { key: 'global', label: 'Global CSS', tone: 'bad', item: '.title', bad: ['g1'], steps: [
        { at: 'checkout', pk: 'req', title: 'Checkout writes .title', text: 'Big red titles for the payment step.', lines: ['g1'] },
        { at: 'blog', pk: 'req', title: 'Blog writes .title too', text: 'Calm ink-coloured article titles.', lines: ['g2'] },
        { at: 'bundle', pk: 'warn', tag: 'both in one file', title: 'The bundler concatenates', text: 'Both rules end up in the same stylesheet. The route that imported checkout.css loaded last.' },
        { at: 'cascade', pk: 'warn', tag: 'same specificity', title: 'Same selector, same specificity', text: 'With equal specificity the rule that comes later wins: checkout\'s.' },
        { at: 'page', pk: 'stuck', tag: 'red, 28px', result: 'red', title: 'The blog title is red',
          text: 'Nobody on the Blog team changed anything.',
          pop: { kind: 'red', t: 'Flow broken: a style leaked across features', p: 'Global CSS has one namespace for the whole app, so two .title rules collide and load order decides. Scope styles: CSS Modules, framework-scoped styles, utilities, or a naming convention like BEM.', fix: 'modules', fixStep: 0 } }
      ] },
      { key: 'modules', label: 'CSS Modules', tone: 'ok', item: '.title', steps: [
        { at: 'build', pk: 'res', tag: 'hash per file', title: 'The build renames classes', text: 'Each .module.css file gets its class names rewritten with the file name and a hash.', lines: ['m1', 'm2'] },
        { at: 'bundle', pk: 'res', tag: '2 different classes', title: 'No collision in the bundle', text: '.Checkout_title__x7Ab2 and .Blog_title__Q2c9d can live side by side.' },
        { at: 'page', pk: 'res', tag: 'ink', result: 'ink', title: 'The blog uses its own class', text: 'The component received the hashed name from the import, so only the Blog rule matches.', lines: ['m3'] }
      ] },
      { key: 'scoped', label: 'Scoped styles (Vue/Svelte/Angular)', tone: 'ok', item: '.title', steps: [
        { at: 'build', pk: 'res', tag: 'data-v-7a3f', title: 'Attributes instead of renamed classes', text: 'Vue adds data-v-7a3f to the component\'s elements and rewrites .title to .title[data-v-7a3f]. Svelte adds a svelte-xyz class; Angular adds _ngcontent attributes.' },
        { at: 'cascade', pk: 'res', tag: 'extra selector', title: 'Only this component\'s elements match', text: 'Checkout\'s rule needs a different attribute, so it no longer reaches the blog.' },
        { at: 'page', pk: 'res', tag: 'ink', result: 'ink', title: 'Fixed by the framework', text: 'The same idea as CSS Modules, done by the framework\'s compiler.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: Tailwind build */
  FWFLOW.labs.push({
    id: 'tailwind-build', lesson: 'tailwind', kicker: 'Workflow · how Tailwind builds your CSS', title: 'From class names in JSX to a 12 KB stylesheet',
    brief: 'Follow the Tailwind Vite plugin through one build, including the class it cannot find.',
    w: 940, h: 330,
    nodes: [
      { id: 'src', x: 20, y: 30, w: 190, h: 64, label: 'Source files', sub: '.tsx .vue .html', color: '#3f7fb3', shape: 'doc' },
      { id: 'scan', x: 260, y: 30, w: 180, h: 64, label: 'Scanner', sub: 'text, not code', color: '#7a4a8c' },
      { id: 'cand', x: 490, y: 30, w: 190, h: 64, label: 'Candidates', sub: 'p-4 md:flex hover:…', color: '#d99a12' },
      { id: 'theme', x: 490, y: 220, w: 190, h: 64, label: '@theme variables', sub: '--color-brand …', color: '#17807a', shape: 'drum' },
      { id: 'gen', x: 730, y: 30, w: 190, h: 64, label: 'Generator', sub: 'rules + variants', color: '#d9622b' },
      { id: 'css', x: 730, y: 220, w: 190, h: 64, label: 'app.css', sub: '~12 KB', color: '#5f8a2e', shape: 'doc' },
      { id: 'miss', x: 160, y: 220, w: 230, h: 64, label: '`bg-${status}-600`', sub: 'never seen', color: '#b0453f', shape: 'pill' }
    ],
    edges: [{ from: 'src', to: 'scan' }, { from: 'scan', to: 'cand' }, { from: 'cand', to: 'gen' }, { from: 'theme', to: 'gen' }, { from: 'gen', to: 'css' }, { from: 'src', to: 'miss', dashed: true }],
    steps: [
      { title: 'Your files', text: 'Components contain class strings like className="flex gap-4 p-4 md:grid-cols-3 hover:bg-brand/90".', on: ['src'] },
      { title: 'Scan as text', text: 'Tailwind reads every source file as plain text and splits it into possible class names. It does not run your code.', on: ['src', 'scan'], go: [['src', 'scan']] },
      { title: 'Candidates', text: 'Tokens it recognises become candidates: flex, gap-4, p-4, md:grid-cols-3, hover:bg-brand/90. Unknown words are ignored.', on: ['scan', 'cand'], go: [['scan', 'cand']] },
      { title: 'Theme values', text: 'bg-brand looks up --color-brand from @theme; p-4 uses --spacing × 4.', on: ['theme', 'gen'], go: [['theme', 'gen']] },
      { title: 'Generate rules', text: 'Each candidate becomes a rule; variants wrap it: md: in @media (width >= 48rem), hover: in :hover (only on devices that can hover).', on: ['cand', 'gen'], go: [['cand', 'gen']] },
      { title: 'A small file', text: 'Only used classes are written: typically 10–30 KB for a whole app.', on: ['gen', 'css'], go: [['gen', 'css']] },
      { title: 'The missing class', text: 'A dynamic string like `bg-${status}-600` never appears whole in the text, so no rule is generated. Map statuses to full class names instead.', on: ['miss'], bad: ['miss'] }
    ]
  });
})();
