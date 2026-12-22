// Chapter 11 · labs: the injector tree in 3D, the Angular CLI in a terminal, inputs/outputs and the interceptor chain as workflows, and a picture of the Angular platform
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'ngcomponents', file: 'ch11-angular-platform.jpg', title: 'Angular, the batteries-included platform',
    alt: 'A warm wooden factory hall seen from above, with labelled stations along a conveyor. At the entrance a workbench labelled "ng CLI" with a robot arm stamps out new component crates, each crate showing three compartments labelled TEMPLATE, CLASS and STYLES. A brass machine labelled "AOT COMPILER" turns template sheets into neat instruction cards. Along the hall: a signal tower with small lamps wired together labelled SIGNALS; a tree of shelves labelled INJECTOR TREE with service boxes on its branches (CartService at the root, WizardState on a lower branch); a railway switch board labelled ROUTER with tracks to /products, /account and a locked gate /admin; a forms desk with stamped checklists labelled REACTIVE FORMS showing a red "email invalid" tag; a pneumatic tube station labelled HttpClient with three filter rings named auth, retry and errors; and a vault labelled NgRx STORE with an action log tape.',
    caption: 'Angular ships one official tool for each job: the CLI, the compiler, signals, dependency injection, the router, forms, HttpClient with interceptors, and NgRx from its community for large shared state.' });

  /* --------------------------------------------------------------- 3D: injector tree */
  FW3D.labs.push({
    id: 'injector-tree', lesson: 'ngdi', kicker: '3D lab · the injector tree', title: 'Where does inject(CartService) come from?',
    brief: 'CheckoutPage and its child CartRow ask for services. Watch Angular walk up the element injectors to the environment (root) injector, see a component-level provider create a second instance, and hit NullInjectorError when HttpClient was never provided.',
    stats: ['Scenario', 'Injectors searched', 'Result'],
    stations: [
      { id: 'row', name: '<app-cart-row>', sub: 'inject(CartService)', color: C.lake, model: 'box', x: -11, z: 3 },
      { id: 'page', name: '<app-checkout>', sub: 'element injector', color: C.persimmon, model: 'box', x: -6, z: -1.5 },
      { id: 'shell', name: '<app-root>', sub: 'element injector', color: C.plum, model: 'box', x: -1, z: 0 },
      { id: 'route', name: 'ROUTE injector', sub: 'providers on route', color: C.mustard, model: 'shelf', x: 4, z: -3 },
      { id: 'root', name: 'ROOT injector', sub: 'providedIn: root + app.config', color: C.teal, model: 'tower', x: 9, z: 0 },
      { id: 'null', name: 'NullInjector', sub: 'throws', color: C.rose, model: 'lock', x: 14, z: 0 },
      { id: 'header', name: '<app-header>', sub: 'inject(CartService)', color: C.moss, model: 'box', x: -1, z: 5 }
    ],
    tracks: [['row', 'page'], ['page', 'shell'], ['shell', 'route'], ['route', 'root'], ['root', 'null'], ['header', 'shell']],
    code: [
      { f: 'cart.service.ts / checkout.ts / app.config.ts' },
      { id: 'c1', t: '@Injectable({ providedIn: \'root\' }) export class CartService { ... }' },
      { id: 'c2', t: 'cart = inject(CartService)          // in CartRow and Header' },
      { id: 'p1', t: '@Component({ selector: \'app-checkout\', providers: [CartService] })   // ✗ second instance' },
      { id: 'h1', t: 'http = inject(HttpClient)           // in ProductApi' },
      { id: 'h2', t: 'providers: [provideRouter(routes)]  // ✗ provideHttpClient() missing' },
      { id: 'h3', t: 'providers: [provideRouter(routes), provideHttpClient()]' }
    ],
    scenarios: [
      { key: 'root', label: 'Found in root', tone: 'ok', item: 'CartService', steps: [
        { at: 'row', pk: 'req', title: 'CartRow asks', text: 'inject(CartService) runs in CartRow\'s field initialiser, an injection context.', lines: ['c2'] },
        { at: 'page', pk: 'req', tag: 'not here', title: 'CheckoutPage\'s element injector', text: 'No providers array mentions CartService. Keep walking up.' },
        { at: 'shell', pk: 'req', tag: 'not here', title: 'The root component', text: 'Nothing here either. Element injectors end; environment injectors start.' },
        { at: 'route', pk: 'req', tag: 'not here', title: 'The route\'s injector', text: 'The checkout route has no providers for it.' },
        { at: 'root', pk: 'res', tag: 'created once', result: 'singleton', title: 'Root has it', text: 'providedIn: "root" registered CartService here. It is created on first request and cached.', lines: ['c1'] },
        { at: 'header', pk: 'res', tag: 'same instance', title: 'The header gets the same one', text: 'Header\'s lookup also ends at root, so header and checkout share one cart.' }
      ] },
      { key: 'shadow', label: 'Component provider: two carts', tone: 'warn', item: 'CartService', bad: ['p1'], steps: [
        { at: 'page', pk: 'warn', tag: 'providers: [CartService]', title: 'A provider on CheckoutPage', text: 'Someone added CartService to the component\'s providers.', lines: ['p1'] },
        { at: 'row', pk: 'req', title: 'CartRow asks', text: 'The lookup starts at CartRow and goes up one level...' },
        { at: 'page', pk: 'warn', tag: 'new instance #2', title: 'Found early', text: 'CheckoutPage\'s injector creates its own CartService. CartRow gets instance #2.' },
        { at: 'header', pk: 'warn', tag: 'instance #1', result: 'two carts', title: 'Header still uses root', text: 'Adding to the cart on checkout does not change the header badge.',
          pop: { kind: 'warn', t: 'Two separate CartService instances', p: 'Element injectors are searched before root, so a component-level provider shadows the singleton. Remove it from providers unless you really want per-component state.', fix: 'root', fixStep: 0 } }
      ] },
      { key: 'missing', label: 'Missing provider', tone: 'bad', item: 'HttpClient', bad: ['h2'], steps: [
        { at: 'row', pk: 'req', title: 'ProductApi needs HttpClient', text: 'Creating ProductApi runs inject(HttpClient).', lines: ['h1'] },
        { at: 'shell', pk: 'req', tag: 'not here', title: 'Up the element injectors', text: 'No component provides HttpClient.' },
        { at: 'root', pk: 'warn', tag: 'not here', title: 'Root does not have it', text: 'app.config.ts only lists provideRouter.', lines: ['h2'] },
        { at: 'null', pk: 'stuck', tag: 'throws', result: 'NullInjectorError', title: 'The NullInjector', text: 'The end of the chain. It throws.',
          pop: { kind: 'red', t: 'Flow broken: NullInjectorError: No provider for HttpClient!', p: 'No injector from the component up to root knows how to create HttpClient. Add provideHttpClient() to the providers in app.config.ts.', fix: 'fixed', fixStep: 0 } }
      ] },
      { key: 'fixed', label: 'Provider added', tone: 'ok', item: 'HttpClient', steps: [
        { at: 'root', pk: 'res', tag: 'provideHttpClient()', title: 'Registered in app.config', text: 'The root environment injector now knows how to build HttpClient.', lines: ['h3'] },
        { at: 'row', pk: 'res', tag: 'resolved', result: 'works', title: 'ProductApi is created', text: 'The same walk now succeeds at root.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: ng CLI */
  FWTERM.labs.push({
    id: 'ng-cli-term', lesson: 'ngcli', kicker: 'Terminal lab · the Angular CLI', title: 'New workspace, generate, serve, test, build',
    brief: 'Create a workspace, generate a component and a service, start the dev server, run the tests, and build. A size budget will complain on the way.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: ng new shop'],
    init: function () { return { created: false, comp: false, svc: false, served: false, tested: false, budget: false, lazy: false, built: false }; },
    commands: [
      { re: /^ng new shop(?: .*)?$/, help: 'ng new shop', run: function (s) { s.created = true; return '✔ Which stylesheet format would you like to use? SCSS\n✔ Do you want to enable Server-Side Rendering (SSR)? No\nCREATE shop/angular.json (2.7 KB)\nCREATE shop/package.json (1.1 KB)\nCREATE shop/src/main.ts (250 bytes)\nCREATE shop/src/app/app.ts (305 bytes)\nCREATE shop/src/app/app.config.ts (318 bytes)\nCREATE shop/src/app/app.routes.ts (77 bytes)\n✔ Packages installed successfully.\n    Successfully initialized git.'; } },
      { re: /^cd shop$/, help: 'cd shop', run: function (s) { return s.created ? '' : { out: 'cd: no such file or directory: shop', err: true }; } },
      { re: /^ng (?:generate|g) (?:component|c) ([\w/-]+)$/, help: 'ng g c features/product-card', run: function (s, m) { if (!s.created) return { out: 'Error: This command is not available when running the Angular CLI outside a workspace.', err: true }; s.comp = true; var n = m[1].split('/').pop(); return 'CREATE src/app/' + m[1] + '/' + n + '.html\nCREATE src/app/' + m[1] + '/' + n + '.spec.ts\nCREATE src/app/' + m[1] + '/' + n + '.ts\nCREATE src/app/' + m[1] + '/' + n + '.scss'; } },
      { re: /^ng (?:generate|g) (?:service|s) ([\w/-]+)$/, help: 'ng g s core/cart', run: function (s, m) { if (!s.created) return { out: 'Error: not in a workspace', err: true }; s.svc = true; var n = m[1].split('/').pop(); return 'CREATE src/app/' + m[1] + '.spec.ts\nCREATE src/app/' + m[1] + '.ts   (@Injectable({ providedIn: \'root\' }) export class ' + n.charAt(0).toUpperCase() + n.slice(1) + ' {})'; } },
      { re: /^ng serve(?: -o| --open)?$|^npm start$/, help: 'ng serve', run: function (s) { if (!s.created) return { out: 'Error: not in a workspace', err: true }; s.served = true; return 'Initial chunk files | Names   | Raw size\nmain.js             | main    | 412.10 kB\nstyles.css          | styles  |  96 bytes\n\nApplication bundle generation complete. [1.204 seconds]\n\nWatch mode enabled. Watching for file changes...\n  ➜  Local:   http://localhost:4200/'; } },
      { re: /^ng test(?: --watch=false)?$|^npm test$/, help: 'ng test --watch=false', run: function (s) { if (!s.created) return { out: 'Error: not in a workspace', err: true }; s.tested = true; return ' ✓ src/app/app.spec.ts (2 tests)\n' + (s.comp ? ' ✓ src/app/features/product-card/product-card.spec.ts (1 test)\n' : '') + (s.svc ? ' ✓ src/app/core/cart.spec.ts (1 test)\n' : '') + '\n Test Files  ' + (1 + (s.comp ? 1 : 0) + (s.svc ? 1 : 0)) + ' passed\n      Tests  ' + (2 + (s.comp ? 1 : 0) + (s.svc ? 1 : 0)) + ' passed'; } },
      { re: /^ng build$/, help: 'ng build', run: function (s) { if (!s.created) return { out: 'Error: not in a workspace', err: true }; if (!s.lazy) { s.budget = true; return { out: 'Initial chunk files   | Names  |  Raw size | Estimated transfer size\nmain-HK3Q2.js         | main   | 612.40 kB |               148.20 kB\n\n▲ [WARNING] bundle initial exceeded maximum budget. Budget 500.00 kB was not met by 112.40 kB with a total of 612.40 kB.\n(The admin dashboard and its chart library are imported eagerly in app.routes.ts.)', err: true }; } s.built = true; return 'Initial chunk files   | Names  |  Raw size | Estimated transfer size\nmain-P81Z0.js         | main   | 288.00 kB |                79.10 kB\n\nLazy chunk files      | Names  |  Raw size\nchunk-ADM42.js        | admin  | 324.40 kB\n\nApplication bundle generation complete. Output location: dist/shop'; } },
      { re: /^fix lazy$/, help: 'fix lazy   (changes the admin route to loadComponent: () => import(...))', run: function (s) { s.lazy = true; return "src/app/app.routes.ts:\n- { path: 'admin', component: AdminDashboard }\n+ { path: 'admin', loadComponent: () => import('./admin/admin-dashboard').then(m => m.AdminDashboard) }"; } },
      { re: /^cat angular\.json$|^grep budget/, help: 'cat angular.json', run: function () { return '"budgets": [\n  { "type": "initial", "maximumWarning": "500kB", "maximumError": "1MB" },\n  { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }\n]'; } },
      { re: /^ls$/, help: 'ls', run: function (s) { return s.created ? 'README.md  angular.json  node_modules/  package.json  public/  src/  tsconfig.app.json  tsconfig.json  tsconfig.spec.json' : 'shop/  (after ng new)'; } }
    ],
    missions: [
      { text: 'Create a workspace with ng new', done: function (s) { return s.created; } },
      { text: 'Generate a component and a service', done: function (s) { return s.comp && s.svc; } },
      { text: 'Start the dev server and run the tests', done: function (s) { return s.served && s.tested; } },
      { text: 'Hit the bundle budget, lazy-load the admin route, and build', done: function (s) { return s.budget && s.built; } }
    ],
    solution: ['ng new shop', 'cd shop', 'ng g c features/product-card', 'ng g s core/cart', 'ng serve', 'ng test --watch=false', 'ng build', 'fix lazy', 'ng build'],
    panel: function (s) {
      return '<h5>Workspace</h5><div class="files"><span class="' + (s.created ? 'stg' : '') + '">' + (s.created ? 'shop/' : '–') + '</span>' + (s.comp ? '<span class="stg">product-card</span>' : '') + (s.svc ? '<span class="stg">cart service</span>' : '') + '</div>' +
        '<h5>Build</h5><div class="files"><span class="' + (s.built ? 'stg' : s.budget ? 'bad' : '') + '">' + (s.built ? 'initial 288 kB ✓' : s.budget ? 'initial 612 kB > 500 kB budget' : '–') + '</span><span class="' + (s.lazy ? 'stg' : '') + '">admin ' + (s.lazy ? 'lazy' : 'eager') + '</span></div>';
    }
  });

  /* --------------------------------------------------------------- workflow: inputs/outputs/model */
  FWFLOW.labs.push({
    id: 'ng-io-flow', lesson: 'ngcomm', kicker: 'Workflow · inputs, outputs and a service', title: 'Change a quantity in the cart',
    brief: 'CartPage renders CartRow, which contains QtyStepper. The header far away shows the count. Follow one click on "+".',
    w: 940, h: 340,
    nodes: [
      { id: 'svc', x: 380, y: 20, w: 190, h: 60, label: 'CartService', sub: 'lines = signal([])', color: '#17807a', shape: 'drum' },
      { id: 'page', x: 120, y: 130, w: 190, h: 60, label: '<app-cart-page>', sub: 'inject(CartService)', color: '#d9622b' },
      { id: 'row', x: 120, y: 250, w: 190, h: 60, label: '<app-cart-row>', sub: '[line] (qtyChange)', color: '#3f7fb3' },
      { id: 'qty', x: 400, y: 250, w: 190, h: 60, label: '<app-qty>', sub: 'value = model(1)', color: '#7a4a8c' },
      { id: 'header', x: 700, y: 130, w: 200, h: 60, label: '<app-header>', sub: 'count = cart.count', color: '#5f8a2e' },
      { id: 'click', x: 700, y: 250, w: 150, h: 50, label: 'User clicks +', sub: '', color: '#d99a12', shape: 'pill' }
    ],
    edges: [
      { from: 'page', to: 'row', label: '[line]' }, { from: 'row', to: 'qty', label: '[(value)]' }, { from: 'click', to: 'qty' },
      { from: 'row', to: 'page', dashed: true, bend: 0.3 }, { from: 'page', to: 'svc' }, { from: 'svc', to: 'header' }
    ],
    steps: [
      { title: 'Inputs down', text: 'CartPage reads cart.lines() and passes each line to CartRow with [line]="line". CartRow passes the quantity to the stepper with [(value)]="qty".', on: ['page', 'row', 'qty'], go: [['page', 'row'], ['row', 'qty']] },
      { title: 'A click', text: 'The user presses + in QtyStepper.', on: ['click', 'qty'], go: [['click', 'qty']] },
      { title: 'model() updates both sides', text: 'value.set(value() + 1) changes the stepper\'s model; Angular emits valueChange so CartRow\'s qty updates too.', on: ['qty', 'row'] },
      { title: 'Output up', text: 'CartRow emits qtyChange({ id, qty: 3 }); CartPage listens with (qtyChange)="cart.setQty($event)".', on: ['row', 'page'], go: [['row', 'page']] },
      { title: 'The service owns the data', text: 'CartService.setQty updates its lines signal immutably.', on: ['page', 'svc'], go: [['page', 'svc']] },
      { title: 'Far-away readers update', text: 'The header never talked to the cart page. It read cart.count() (a computed), so Angular marks it for check and the badge shows the new count.', on: ['svc', 'header'], go: [['svc', 'header']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: interceptor chain */
  FWFLOW.labs.push({
    id: 'ng-interceptors', lesson: 'nghttp', kicker: 'Workflow · HttpClient and interceptors', title: 'GET /api/orders with an expired token',
    brief: 'Follow one request through auth, refresh-on-401 and error interceptors to the backend and back.',
    w: 960, h: 340,
    nodes: [
      { id: 'comp', x: 20, y: 30, w: 160, h: 60, label: 'OrdersPage', sub: 'toSignal(api.list())', color: '#d9622b' },
      { id: 'auth', x: 230, y: 30, w: 160, h: 60, label: 'authInterceptor', sub: 'clone + Bearer', color: '#3f7fb3' },
      { id: 'refresh', x: 440, y: 30, w: 170, h: 60, label: 'refreshOn401', sub: 'catchError(401)', color: '#7a4a8c' },
      { id: 'errors', x: 660, y: 30, w: 160, h: 60, label: 'errorInterceptor', sub: 'toast + log', color: '#b0453f' },
      { id: 'api', x: 800, y: 230, w: 140, h: 64, label: 'API server', sub: '/api/orders', color: '#17807a', shape: 'cloud' },
      { id: 'token', x: 440, y: 230, w: 170, h: 60, label: 'POST /auth/refresh', sub: 'new access token', color: '#d99a12', shape: 'pill' }
    ],
    edges: [
      { from: 'comp', to: 'auth' }, { from: 'auth', to: 'refresh' }, { from: 'refresh', to: 'errors' }, { from: 'errors', to: 'api' },
      { from: 'refresh', to: 'token', dashed: true }, { from: 'api', to: 'comp', dashed: true, bend: 0.2 }
    ],
    steps: [
      { title: 'Subscribe', text: 'toSignal subscribes to api.list(); HttpClient builds an HttpRequest and hands it to the first interceptor.', on: ['comp', 'auth'], go: [['comp', 'auth']] },
      { title: 'Add the token', text: 'authInterceptor clones the request with Authorization: Bearer <old token> and calls next(req).', on: ['auth', 'refresh'], go: [['auth', 'refresh']] },
      { title: 'Down to the server', text: 'The remaining interceptors pass it on; the backend sends GET /api/orders.', on: ['refresh', 'errors', 'api'], go: [['refresh', 'errors'], ['errors', 'api']] },
      { title: '401 Unauthorized', text: 'The token expired. The response travels back up the chain as an error.', on: ['api', 'errors', 'refresh'], bad: ['api'] },
      { title: 'Refresh and retry', text: 'refreshOn401\'s catchError sees 401, calls POST /auth/refresh once (shared if several requests fail together), then retries the original request with the new token.', on: ['refresh', 'token'], go: [['refresh', 'token']] },
      { title: '200 OK back to the component', text: 'The retried request succeeds. The data flows back through the interceptors to the signal, and the template renders the orders. The user never saw the expiry.', on: ['api', 'comp'], go: [['api', 'comp']] }
    ]
  });
})();
