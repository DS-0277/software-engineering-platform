// Chapter 10 · labs: Vue's reactivity engine in 3D, the v-model round trip, a router guard workflow, a Vue project in the terminal, and a picture of the Vue toolbox
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'vue-composition', file: 'ch10-vue-workshop.jpg', title: 'The Vue workshop',
    alt: 'A warm wooden workshop seen from slightly above. On the left, an old cabinet labelled OPTIONS API has drawers marked data, computed, methods, watch and mounted; pieces of one feature called SEARCH are scattered across every drawer. On the right, a modern workbench labelled COMPOSITION API holds neat labelled trays: one tray called useSearch contains a query jar, a results lens and a watch bell together; another tray called usePagination holds page cards. A small robot carries a tray labelled useSearch to a second workbench, showing reuse. On the wall, a brass panel labelled REACTIVITY shows a ref jar with a .value tag connected by thin copper wires to a computed lens and a screen; a wire labelled "destructured copy" hangs loose and unplugged. A shelf in the back holds labelled boxes PINIA STORE, VUE ROUTER and PLUGINS.',
    caption: 'The Options API sorts code by kind; the Composition API groups it by feature so it can be lifted out as a composable and reused. Underneath, refs and computed values are wired together by Vue\'s reactivity system.' });

  /* --------------------------------------------------------------- 3D: reactivity engine */
  FW3D.labs.push({
    id: 'vue-reactivity-engine', lesson: 'vue-reactivity', kicker: '3D lab · Vue\'s reactivity engine', title: 'One write to cart.items, followed through the dependency graph',
    brief: 'A cart component reads items through computed subtotal and total; a watcher saves to localStorage. Follow a push through track and trigger, then see how destructuring silently disconnects the wire.',
    stats: ['Scenario', 'Effects scheduled', 'Renders'],
    stations: [
      { id: 'click', name: 'CLICK', sub: 'add(mug)', color: C.mustard, model: 'laptop', x: -11, z: 0 },
      { id: 'proxy', name: 'PROXY', sub: 'items (ref → reactive)', color: C.persimmon, model: 'gate', x: -6, z: 0 },
      { id: 'deps', name: 'DEP MAP', sub: 'key → effects', color: C.plum, model: 'shelf', x: -1, z: 0 },
      { id: 'subtotal', name: 'computed subtotal', sub: 'cached', color: C.teal, model: 'gears', x: 4, z: -4.5 },
      { id: 'total', name: 'computed total', sub: 'cached', color: C.teal, model: 'gears', x: 4, z: 0 },
      { id: 'watch', name: 'watch(items)', sub: 'localStorage', color: C.lake, model: 'drum', x: 4, z: 4.5 },
      { id: 'queue', name: 'SCHEDULER', sub: 'nextTick queue', color: C.rose, model: 'stack', x: 9, z: 0 },
      { id: 'screen', name: 'SCREEN', sub: 'one render', color: C.moss, model: 'monitor', x: 13.5, z: 0 }
    ],
    tracks: [['click', 'proxy'], ['proxy', 'deps'], ['deps', 'subtotal'], ['deps', 'watch'], ['subtotal', 'total'], ['total', 'queue'], ['watch', 'queue'], ['queue', 'screen']],
    code: [
      { f: 'Cart.vue  <script setup>' },
      { id: 'r1', t: 'const items = ref([])' },
      { id: 'r2', t: 'const subtotal = computed(() => items.value.reduce((s, i) => s + i.price * i.qty, 0))' },
      { id: 'r3', t: 'watch(items, save, { deep: true })' },
      { id: 'r4', t: 'function add(p) { items.value.push({ ...p, qty: 1 }) }' },
      { id: 'b1', t: 'const { count } = cartState            // ✗ plain number, nothing tracks it' },
      { id: 'b2', t: 'const { count } = toRefs(cartState)    // ✓ count.value stays linked' }
    ],
    scenarios: [
      { key: 'track', label: 'First render: track', tone: 'ok', item: 'render', steps: [
        { at: 'screen', pk: 'req', tag: 'render effect', title: 'The component renders for the first time', text: 'Vue runs the render function as an "effect". While it runs, Vue remembers it as the active effect.', lines: ['r1'] },
        { at: 'total', pk: 'req', title: 'The template reads total', text: 'total is a computed, so it runs its getter, which reads subtotal, which reads items.value.', lines: ['r2'] },
        { at: 'proxy', pk: 'req', tag: 'get trap', title: 'Every read goes through the proxy', text: 'The get trap calls track(items, "value") and track(array, "length") and each element\'s price and qty.' },
        { at: 'deps', pk: 'res', tag: '4 subscribers', result: 'graph built', title: 'The dependency map is filled', text: 'items now lists subtotal and the watcher; subtotal lists total; total lists the render effect. Nobody declared these: they were recorded while reading.' }
      ] },
      { key: 'trigger', label: 'A push: trigger', tone: 'ok', item: 'add(mug)', steps: [
        { at: 'click', pk: 'req', title: 'The user adds a mug', text: 'add() pushes a new object into items.value. In Vue that mutation is fine.', lines: ['r4'] },
        { at: 'proxy', pk: 'req', tag: 'set trap', title: 'The set trap fires', text: 'Writing index 2 and length calls trigger(array, "length").' },
        { at: 'deps', pk: 'req', tag: 'look up subscribers', title: 'Who read this?', text: 'The dep map says: subtotal and watch(items).' },
        { at: 'subtotal', pk: 'res', tag: 'marked dirty', title: 'Computed values are marked dirty, not recalculated', text: 'subtotal and total will recompute lazily the next time someone reads them.' },
        { at: 'watch', pk: 'res', tag: 'queued', title: 'The watcher is queued', text: 'By default watchers run before the render (flush: "pre") in the same tick.', lines: ['r3'] },
        { at: 'queue', pk: 'res', tag: '1 render job', title: 'Three pushes, one render', text: 'If add() runs three times in one click, the render job is queued once. Vue flushes the queue in a microtask.' },
        { at: 'screen', pk: 'res', tag: 'patched', result: '1 render, 2 effects', title: 'One patch', text: 'The render reads total (recomputed now), the compiler\'s patch flags update only the changed text.' }
      ] },
      { key: 'destructure', label: 'Destructured: wire cut', tone: 'bad', item: 'count++', bad: ['b1'], steps: [
        { at: 'deps', pk: 'warn', title: 'A copy is taken', text: 'const { count } = cartState reads count once, through the proxy, outside any effect. count is now a plain number.', lines: ['b1'] },
        { at: 'screen', pk: 'warn', tag: 'reads a number', title: 'The template reads the copy', text: 'Reading a plain number does not go through any get trap, so nothing is tracked.' },
        { at: 'click', pk: 'req', title: 'cartState.count changes', text: 'Some code increments cartState.count. The proxy triggers... but the render never subscribed.' },
        { at: 'queue', pk: 'stuck', tag: '0 jobs', result: 'screen stuck', title: 'Nothing is scheduled', text: 'No subscriber, no job. The badge still shows the old count.',
          pop: { kind: 'red', t: 'Flow broken: the screen never updates', p: 'Destructuring copied the value out of the reactive proxy, so the render effect has no dependency on cartState.count. Keep the link with toRefs(cartState), read cartState.count directly, or use a ref.', fix: 'trigger', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: v-model on a component */
  FWFLOW.labs.push({
    id: 'vmodel-round-trip', lesson: 'vue-components', kicker: 'Workflow · v-model on a component', title: 'The star rating round trip',
    brief: 'ReviewForm owns score and writes <StarRating v-model="score" />. Follow one click from the child back to the owner and down again.',
    w: 900, h: 330,
    nodes: [
      { id: 'form', x: 350, y: 20, w: 200, h: 64, label: '<ReviewForm>', sub: 'score = ref(2)', color: '#d9622b' },
      { id: 'stars', x: 120, y: 210, w: 220, h: 64, label: '<StarRating>', sub: 'modelValue · emits', color: '#3f7fb3' },
      { id: 'compiled', x: 590, y: 210, w: 260, h: 64, label: 'Compiled props', sub: 'modelValue + onUpdate:modelValue', color: '#7a4a8c', shape: 'doc' },
      { id: 'click', x: 20, y: 40, w: 150, h: 50, label: 'User clicks', sub: '4th star', color: '#d99a12', shape: 'pill' },
      { id: 'dom', x: 730, y: 40, w: 150, h: 50, label: 'Screen', sub: '★★★★☆', color: '#5f8a2e', shape: 'doc' }
    ],
    edges: [
      { from: 'form', to: 'stars', label: 'modelValue', bend: 0.15 }, { from: 'stars', to: 'form', label: 'update:modelValue', bend: 0.15, dashed: true },
      { from: 'form', to: 'compiled' }, { from: 'click', to: 'stars' }, { from: 'form', to: 'dom' }
    ],
    steps: [
      { title: 'Sugar', text: 'v-model="score" on a component compiles to two props: :modelValue="score" and @update:modelValue="v => score = v".', on: ['form', 'compiled'], go: [['form', 'compiled']] },
      { title: 'Prop down', text: 'StarRating receives modelValue = 2 and draws two filled stars. It must not change the prop itself.', on: ['form', 'stars'], go: [['form', 'stars']] },
      { title: 'A click', text: 'The user clicks the fourth star.', on: ['click', 'stars'], go: [['click', 'stars']] },
      { title: 'Event up', text: 'The child calls emit("update:modelValue", 4). That simply calls the onUpdate:modelValue function the parent passed.', on: ['stars', 'form'], go: [['stars', 'form']] },
      { title: 'The owner updates', text: 'ReviewForm sets score.value = 4. score is a ref, so its subscribers (this render) are triggered.', on: ['form'] },
      { title: 'Down again', text: 'The new modelValue flows into StarRating and the screen shows four stars. With defineModel() the child writes model.value = 4 and Vue does both halves for you.', on: ['form', 'stars', 'dom'], go: [['form', 'stars'], ['form', 'dom']] },
      { title: 'If the child mutated its prop', text: 'Writing props.modelValue = 4 inside the child would warn and not update the owner: the data belongs to ReviewForm.', on: ['stars'], bad: ['stars'] }
    ]
  });

  /* --------------------------------------------------------------- workflow: router navigation with a guard */
  FWFLOW.labs.push({
    id: 'router-guard-flow', lesson: 'vue-router', kicker: 'Workflow · a navigation in Vue Router', title: 'A guest clicks "My orders"',
    brief: 'Follow one navigation through matching, the global guard, a redirect to login, lazy loading and RouterView.',
    w: 940, h: 340,
    nodes: [
      { id: 'link', x: 20, y: 30, w: 170, h: 54, label: '<RouterLink>', sub: '/account/orders', color: '#d99a12', shape: 'pill' },
      { id: 'match', x: 250, y: 30, w: 190, h: 64, label: 'Matcher', sub: 'ranked routes', color: '#7a4a8c' },
      { id: 'guard', x: 500, y: 30, w: 190, h: 64, label: 'beforeEach', sub: 'meta.requiresAuth?', color: '#d9622b' },
      { id: 'login', x: 500, y: 230, w: 190, h: 64, label: '/login?next=…', sub: 'redirect', color: '#b0453f' },
      { id: 'lazy', x: 750, y: 30, w: 170, h: 64, label: 'import()', sub: 'Orders chunk', color: '#3f7fb3', shape: 'cloud' },
      { id: 'view', x: 750, y: 230, w: 170, h: 64, label: '<RouterView>', sub: 'renders match', color: '#5f8a2e', shape: 'doc' },
      { id: 'history', x: 250, y: 230, w: 190, h: 64, label: 'history.pushState', sub: 'URL + back button', color: '#17807a' }
    ],
    edges: [
      { from: 'link', to: 'match' }, { from: 'match', to: 'guard' }, { from: 'guard', to: 'login', dashed: true }, { from: 'guard', to: 'lazy' },
      { from: 'lazy', to: 'view' }, { from: 'login', to: 'history' }, { from: 'history', to: 'view', bend: 0.25 }
    ],
    steps: [
      { title: 'A click, no page load', text: 'RouterLink prevents the browser\'s normal navigation and calls router.push("/account/orders").', on: ['link', 'match'], go: [['link', 'match']] },
      { title: 'Match', text: 'The matcher ranks routes (static segments beat params) and finds the nested record /account → orders, with meta.requiresAuth on the parent.', on: ['match'] },
      { title: 'The guard runs', text: 'beforeEach(to) sees to.meta.requiresAuth and no user.', on: ['guard'], go: [['match', 'guard']] },
      { title: 'Redirect', text: 'It returns { name: "login", query: { next: to.fullPath } }. The first navigation is cancelled and a new one starts.', on: ['guard', 'login'], go: [['guard', 'login']], bad: ['guard'] },
      { title: 'URL and view update', text: 'The router pushes /login?next=/account/orders into history and RouterView renders Login.', on: ['login', 'history', 'view'], go: [['login', 'history'], ['history', 'view']] },
      { title: 'After signing in', text: 'Login calls router.push(route.query.next). This time the guard returns nothing, so navigation continues.', on: ['guard', 'lazy'], go: [['guard', 'lazy']] },
      { title: 'Lazy chunk, then render', text: 'Orders.vue is loaded on demand with import(), currentRoute updates, and the account layout\'s own RouterView shows Orders.', on: ['lazy', 'view'], go: [['lazy', 'view']] }
    ]
  });

  /* --------------------------------------------------------------- terminal: a Vue project */
  var created = function (s) { return s.created; };
  FWTERM.labs.push({
    id: 'vue-project-term', lesson: 'vue-tooling', kicker: 'Terminal lab · a Vue project', title: 'Scaffold, run, test, type-check, build',
    brief: 'Create a Vue project with Router, Pinia and Vitest, start the dev server, run the component tests, catch a template type error with vue-tsc, and build for production.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: npm create vue@latest shop'],
    init: function () { return { created: false, installed: false, dev: false, tested: false, typeErr: false, typeFixed: false, built: false }; },
    commands: [
      { re: /^npm create vue@latest(?: shop)?$/, help: 'npm create vue@latest shop', run: function (s) { s.created = true; return 'Vue.js - The Progressive JavaScript Framework\n\n✔ Project name: … shop\n✔ Add TypeScript? … Yes\n✔ Add Vue Router for Single Page Application development? … Yes\n✔ Add Pinia for state management? … Yes\n✔ Add Vitest for Unit Testing? … Yes\n✔ Add an End-to-End Testing Solution? › Playwright\n✔ Add ESLint for code quality? … Yes\n\nScaffolding project in ~/code/shop...\nDone. Now run:\n\n  cd shop\n  npm install\n  npm run dev'; } },
      { re: /^cd shop$/, help: 'cd shop', run: function (s) { return s.created ? '' : { out: 'cd: no such file or directory: shop', err: true }; } },
      { re: /^ls$/, help: 'ls', run: function (s) { return s.created ? 'README.md  e2e/  env.d.ts  index.html  package.json  public/  src/  tsconfig.app.json  tsconfig.json  vite.config.ts  vitest.config.ts' : 'shop/  (empty until you scaffold)'; } },
      { re: /^ls src$/, help: 'ls src', run: function () { return 'App.vue  assets/  components/  main.ts  router/  stores/  views/\ncomponents/__tests__/HelloWorld.spec.ts'; } },
      { re: /^npm (?:install|i)$/, help: 'npm install', run: function (s) { if (!s.created) return { out: 'npm error enoent Could not read package.json', err: true }; s.installed = true; return 'added 312 packages, and audited 313 packages in 9s\nfound 0 vulnerabilities'; } },
      { re: /^npm run dev$/, help: 'npm run dev', run: function (s) { if (!s.installed) return { out: 'sh: vite: command not found   (run npm install first)', err: true }; s.dev = true; return '  VITE v7.3.0  ready in 412 ms\n\n  ➜  Local:   http://localhost:5173/\n  ➜  Vue DevTools: Open http://localhost:5173/__devtools__/ as a separate window\n  ➜  press h + enter to show help\n\n(Edit a .vue file and the page updates in place, keeping component state.)'; } },
      { re: /^npm run test:unit(?: -- --run)?$|^npx vitest run$/, help: 'npm run test:unit -- --run', run: function (s) { if (!s.installed) return { out: 'sh: vitest: command not found', err: true }; s.tested = true; return ' ✓ src/components/__tests__/HelloWorld.spec.ts (1 test) 18ms\n ✓ src/components/__tests__/StarRating.spec.ts (3 tests) 31ms\n ✓ src/stores/__tests__/cart.spec.ts (4 tests) 6ms\n\n Test Files  3 passed (3)\n      Tests  8 passed (8)'; } },
      { re: /^npm run type-check$|^npx vue-tsc --build$|^npx vue-tsc --noEmit$/, help: 'npm run type-check', run: function (s) { if (!s.installed) return { out: 'sh: vue-tsc: command not found', err: true }; if (!s.typeFixed) { s.typeErr = true; return { out: 'src/views/ProductView.vue:14:17 - error TS2322: Type \'string\' is not assignable to type \'number\'.\n\n14   <StarRating :model-value="product.rating" readonly />\n                   ~~~~~~~~~~~\n  (product.rating comes from the API as a string)\n\nFound 1 error.', err: true }; } return 'vue-tsc --build --force\n(no errors)'; } },
      { re: /^fix rating$/, help: 'fix rating   (converts with Number(product.rating))', run: function (s) { s.typeFixed = true; return 'src/views/ProductView.vue:14  :model-value="product.rating"  →  :model-value="Number(product.rating)"'; } },
      { re: /^npm run build$/, help: 'npm run build', run: function (s) { if (!s.installed) return { out: 'sh: run-p: command not found', err: true }; if (!s.typeFixed) { s.typeErr = true; return { out: '> run-p type-check "build-only {@}" --\n\nsrc/views/ProductView.vue:14:17 - error TS2322: Type \'string\' is not assignable to type \'number\'.\nERROR: "type-check" exited with 2.', err: true }; } s.built = true; return 'vite v7.3.0 building for production...\n✓ 64 modules transformed.\ndist/index.html                   0.43 kB\ndist/assets/index-Cq3k.css        3.10 kB │ gzip:  1.12 kB\ndist/assets/OrdersView-a81f.js    2.41 kB │ gzip:  1.05 kB\ndist/assets/index-9f2d.js        98.70 kB │ gzip: 38.90 kB\n✓ built in 1.21s'; } }
    ],
    missions: [
      { text: 'Scaffold a Vue project with Router, Pinia and Vitest', done: created },
      { text: 'Install and start the dev server', done: function (s) { return s.dev; } },
      { text: 'Run the unit tests', done: function (s) { return s.tested; } },
      { text: 'Find the template type error with vue-tsc and fix it', done: function (s) { return s.typeErr && s.typeFixed; } },
      { text: 'Build for production', done: function (s) { return s.built; } }
    ],
    solution: ['npm create vue@latest shop', 'cd shop', 'npm install', 'npm run dev', 'npm run test:unit -- --run', 'npm run type-check', 'fix rating', 'npm run build'],
    panel: function (s) {
      return '<h5>Project</h5><div class="files"><span class="' + (s.created ? 'stg' : '') + '">' + (s.created ? 'shop/ scaffolded' : 'not created') + '</span><span class="' + (s.installed ? 'stg' : '') + '">' + (s.installed ? 'node_modules ✓' : 'no node_modules') + '</span></div>' +
        '<h5>Checks</h5><div class="files"><span class="' + (s.tested ? 'stg' : '') + '">tests ' + (s.tested ? '8/8' : '–') + '</span><span class="' + (s.typeFixed ? 'stg' : s.typeErr ? 'bad' : '') + '">vue-tsc ' + (s.typeFixed ? 'clean' : s.typeErr ? '1 error' : '–') + '</span><span class="' + (s.built ? 'stg' : '') + '">build ' + (s.built ? 'dist/ ✓' : '–') + '</span></div>';
    }
  });
})();
